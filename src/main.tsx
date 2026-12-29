/**
 * TruthScan AI Detector: Reddit Developer Platform (Devvit) app.
 *
 * Adds a moderator-only post menu action, "Check if AI (TruthScan)". It sends the
 * post's image URL to TruthScan's detect-by-URL service and replies on the post
 * with the verdict. The app stores nothing and runs only when a moderator asks.
 *
 * Single allowlisted host: the service below downloads the image and runs the
 * detection, so the app never contacts any other host.
 */

import { Devvit, SettingScope } from '@devvit/public-api';
import { errorMessage, formatReply, imageUrlFromPost } from './verdict.js';

const DETECT_URL = 'https://detect-url.truthscans.com';

// Devvit cuts off any fetch at 30 seconds. Leave room for the image download and upload.
const MAX_WAIT_SECONDS = 20;

Devvit.configure({
  redditAPI: true,
  http: { domains: ['detect-url.truthscans.com'] },
});

Devvit.addSettings([
  {
    type: 'string',
    name: 'truthscanApiKey',
    label: 'TruthScan API key',
    scope: SettingScope.App,
    isSecret: true,
  },
]);

Devvit.addMenuItem({
  location: 'post',
  forUserType: 'moderator',
  label: 'Check if AI (TruthScan)',
  onPress: async (event, context) => {
    const { reddit, ui, settings } = context;

    const apiKey = await settings.get<string>('truthscanApiKey');
    if (!apiKey) {
      ui.showToast('TruthScan is not set up yet. Please contact support.');
      return;
    }

    const postId = event.targetId ?? context.postId;
    if (!postId) {
      ui.showToast('Could not identify the post.');
      return;
    }

    try {
      const post = await reddit.getPostById(postId);
      const imageUrl = imageUrlFromPost(post);
      if (!imageUrl) {
        ui.showToast('No single image found on this post to check.');
        return;
      }

      ui.showToast('Checking the image with TruthScan…');
      const res = await fetch(DETECT_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', apikey: apiKey },
        body: JSON.stringify({ url: imageUrl, max_wait_seconds: MAX_WAIT_SECONDS }),
      });
      if (!res.ok) {
        console.error(`TruthScan check failed with status ${res.status}`);
        ui.showToast(errorMessage(res.status));
        return;
      }

      const text = formatReply((await res.json()) as Record<string, unknown>);
      if (!text) {
        ui.showToast('TruthScan has no clear result for this image. Nothing was posted.');
        return;
      }
      await reddit.submitComment({ id: postId, text });
      ui.showToast('Posted the TruthScan result.');
    } catch (err) {
      console.error('TruthScan check failed:', err);
      ui.showToast(errorMessage(500));
    }
  },
});

export default Devvit;
