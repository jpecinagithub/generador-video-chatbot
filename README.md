# Video Generator — prompt to video, free

A public web page with a chatbot: write a prompt, optionally add up to 4 images,
and download a free video of **up to 60 seconds**, generated automatically.

## How it works

1. The prompt goes to a free AI model through the spark-chat gateway
   (`https://jpecina.duckdns.org/spark/chat`, Oracle + `opencode run`,
   model `opencode/mimo-v2.6-flash-free`, CORS open). The model returns a
   JSON scene plan: title, palette, scenes with headline, subtitle, motif, mood.
2. The browser renders the scenes on Canvas (sunrise, mountains, sea, river,
   city, forest, stars, celebration, abstract), weaves in the user's images
   (they never leave the device), adds generated WebAudio music, records with
   `MediaRecorder` and **downloads the file automatically** (MP4 when the
   browser supports it, WebM otherwise).
3. If the gateway does not answer, a local plan is built from the prompt, so
   the page still produces a video.

Rendering is real time: a 60-second video takes about a minute plus the
planning call (usually 10–30 seconds).

## Features

- Bilingual EN/ES (EN default), fully responsive, PWA (manifest + service worker).
- Durations 10/15/30/45/60 s, formats 16:9, 9:16, 1:1.
- No sign-up, no API key in the page, no backend of its own.
- Vercel Web Analytics script included (enable it in the Vercel project).

## Deploy

Static site, no build step. Import this repository in Vercel and deploy.
The only external dependency at runtime is the spark-chat gateway above;
if it is down, the local fallback plan still generates a video.

Built by Jon Peciña — jpecina@gmail.com
