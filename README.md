# TruthScan AI Detector

TruthScan AI Detector helps moderators check whether the image in a post was made or edited with AI.

When a moderator picks **Check if AI (TruthScan)** from a post's menu, the app checks the image and replies on the post with a result, for example "Likely AI-generated (93% confidence)".

**Who it is for:** moderators of communities where it matters whether an image is real, such as photography, art, news, pets, travel and marketplace communities.

**What to know before you install it**

- **Only moderators can run a check.** Other members don't see the menu option.
- **Nothing happens by itself.** The app checks one image, on one post, each time a moderator asks. It never scans the community, and it never removes, reports or locks a post.
- **The result is public.** It is posted as a comment by the app's own account, and the comment says that it is automated.
- **AI detection can be wrong.** Treat a result as one signal, not as proof, and don't remove a post or ban someone because of it alone.
- **It checks single images.** Galleries, crossposts, videos, text posts and links to web pages are not checked.
- **The image is checked outside Reddit.** The app sends the image's web address to TruthScan, the company that runs this app. See "Privacy and data" below.

## Install and set up

1. Open the app's page in the Reddit App Directory at https://developers.reddit.com/apps/truthscanai-app and choose to add it to a community.
2. Pick a community where you are a moderator, and confirm.

That is all. There are no settings to fill in, and you don't need a TruthScan account or key.

## Check an image

1. Open a post that has a single image.
2. Open the post's menu (the **...** button).
3. Choose **Check if AI (TruthScan)**.
4. Wait for the message "Posted the TruthScan result". Most checks finish within 30 seconds.
5. Read the app's comment on the post.

If you don't want to keep the result, remove the comment as you would any other. Running a second check on the same post adds a second comment.

## What the results mean

| Result | Meaning |
| --- | --- |
| Likely AI-generated | The whole image looks like it was made by an AI tool. |
| Likely edited with AI | The image looks real, but parts of it look changed with AI. |
| Likely digitally edited | The image looks changed with ordinary editing software. |
| Likely real | No strong signs of AI were found. |

The percentage shows how sure TruthScan is of that result. The lower it is, the more careful you should be.

## If something goes wrong

The app shows a short message and posts nothing.

| Message | What to do |
| --- | --- |
| No single image found on this post to check | The post is a gallery, crosspost, video, text or link post. The app can't check it. |
| TruthScan could not read this image | The image is private, larger than 10 MB, or in a format that is not supported. JPG, PNG, WebP, GIF, BMP, TIFF and AVIF work. |
| TruthScan has no clear result for this image | The check finished without a reliable answer. |
| This check is taking too long | Try again in a minute. |
| TruthScan is not available right now, or is not set up yet | Contact support, using the address below. |

## Remove the app

Open the app's page in the Reddit App Directory, choose your community under **Installed in communities**, and choose **Remove from community**. Comments it already posted stay until you remove them.

## Fetch Domains

The following domain is requested for this app:

- `detect-url.truthscans.com` - TruthScan's own image checking service. It is the only outside address the app contacts, and only when a moderator asks for a check.

**Why it is needed:** Devvit has no built-in way to tell whether an image was made with AI. This service gives that answer.

**What it is:** a detection service, not a chatbot or an image generator. It gives an image a label and a confidence score. It does not write text or create content.

**Who runs it:** Undetectable Inc., doing business as TruthScan, which also makes this app. The image detection API behind it is public and documented at https://truthscan.com/truthscan-ai-image-detection-api-documentation, and the code of this service is public at https://github.com/truthscan/truthscan-detect-url-worker.

**What is sent:** the web address of the post's image, a time limit for the check, and the app's own TruthScan key.

**What comes back:** a label, such as "AI Generated" or "Real", and a confidence score.

## Privacy and data

- The app sends TruthScan the image's web address and nothing else from Reddit: no usernames, post titles, post text, comments or votes.
- TruthScan downloads that image to check it. The TruthScan account this app uses has Zero Data Retention turned on, so the image is deleted once the check is done and is not used to train or improve any AI model.
- TruthScan keeps usage records, such as how many checks were made and when. They don't include the images or the results.
- The app itself stores nothing.
- Data from Reddit is never sold, and never used for advertising or to build profiles of people.

Terms of Service: https://truthscan.com/terms

Privacy Policy: https://truthscan.com/privacy

## Support

Questions, problems, or a result that looks wrong: contact@truthscan.com

TruthScan is an independent company. It is not affiliated with or endorsed by Reddit.

## For developers

```bash
npm install
npm test
npx devvit login
npx devvit playtest <your_test_community>
npx devvit settings set truthscanApiKey
```

The app needs one secret, `truthscanApiKey`, set once by the developer for every community. Use a key from a TruthScan account that has Zero Data Retention turned on, because "Privacy and data" above depends on it.

`src/main.tsx` holds the menu action, and `src/verdict.ts` holds the image selection and the comment text.
