# Video Generator — prompt to 3D animated video, produced by Muse

A public web page with a chatbot: write a prompt, optionally add
reference images, and download a 3D animated video of up to
**60 seconds**, produced only with Muse's own video production.

## Minimum quality template (always on)

Every prompt is produced with the minimum quality template: 3D
family-film animation in the style of the reference short
"La llave del faro" — expressive consistent characters, cinematic
moving camera, lighting evolving from golden hour to night,
orchestral adventure music, no flat 2D, no slideshow.
See `PLANTILLA-MINIMA.md`. The earlier Canvas version was rejected
for quality and removed.

## How it works

1. The page posts the prompt to the production queue
   (`server/queue.mjs`, on Jon's Oracle server at `/video-jobs/`).
2. The Muse workspace (account 2) polls the queue on a schedule,
   produces the video with Muse Video applying the quality
   template, stitches the clips to the requested duration and
   uploads the finished MP4 back to the queue.
3. The page polls the job, previews the result and downloads it
   automatically. Production takes a while; that is expected.

No external video service is used. See `server/WORKER.md` for the
production loop and `server/DEPLOY.md` for the queue deployment.

## Deploy

Page: import this repository in Vercel, no build step, no variables.
Queue: follow `server/DEPLOY.md` on the Oracle server, then schedule
the production loop in the Muse account. Bilingual EN/ES,
responsive, PWA, Vercel Web Analytics script included.

Built by Jon Peciña — jpecina@gmail.com
