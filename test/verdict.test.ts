import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errorMessage, formatReply, imageUrlFromPost } from '../src/verdict.ts';

const done = (final_result: unknown, final_label_confidence?: unknown, result = 50) => ({
  status: 'done',
  result,
  result_details: { final_result, final_label_confidence },
});

test('finds the image on single-image posts only', () => {
  assert.equal(imageUrlFromPost({ url: 'https://i.redd.it/abc.JPG' }), 'https://i.redd.it/abc.JPG');
  assert.equal(imageUrlFromPost({ url: 'https://i.imgur.com/a.png?1' }), 'https://i.imgur.com/a.png?1');
  for (const url of [
    undefined,
    '',
    '/r/test/comments/1/x',
    'http://i.redd.it/abc.jpg',
    'https://www.reddit.com/gallery/abc',
    'https://v.redd.it/abc',
    'https://i.imgur.com/a.gifv',
    'https://example.com/story.jpg.html',
  ]) {
    assert.equal(imageUrlFromPost({ url }), null, String(url));
  }
});

test('uses the final label and its confidence, not the first-stage score', () => {
  assert.match(formatReply(done('AI Generated', 90.24, 90.24))!, /Likely AI-generated\*\* \(90% confidence\)/);
  assert.match(formatReply(done('Real', 80, 20))!, /Likely real.*\(80% confidence\)/);
  assert.match(formatReply(done('AI Edited', 77, 12))!, /Likely edited with AI\*\* \(77% confidence\)/);
  assert.match(formatReply(done('Digitally Edited', 66, 12))!, /Likely digitally edited\*\* \(66% confidence\)/);
});

test('leaves the confidence out when the API gives none', () => {
  assert.doesNotMatch(formatReply(done('Real', null))!, /%/);
});

test('posts nothing without a clear verdict', () => {
  assert.equal(formatReply({}), null);
  assert.equal(formatReply({ status: 'pending' }), null);
  assert.equal(formatReply(done(null, null, 3)), null);
  assert.equal(formatReply(done('Uncertain', 50)), null);
});

test('comments say they are automated and carry no link', () => {
  const text = formatReply(done('Real', 80))!;
  assert.match(text, /automated app/);
  assert.match(text, /can be wrong/);
  assert.doesNotMatch(text, /https?:|\.com/);
});

test('errors never claim that something was posted', () => {
  for (const status of [400, 403, 500, 502, 504]) assert.match(errorMessage(status), /Nothing was posted/);
});
