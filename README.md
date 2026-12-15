# Video Generator — prompt to 3D animated video

A public web page with a chatbot: write a prompt, optionally add a start
image (and an end image), and download a 3D animated video of up to
**60 seconds**, generated automatically.

## Minimum quality template (always on)

Every prompt sent from the page is wrapped **on the server** with the
minimum quality template: 3D family-film animation in the style of the
reference short "La llave del faro" — expressive consistent characters,
cinematic moving camera, lighting evolving from golden hour to night,
orchestral adventure music, no flat 2D, no slideshow. The page shows the
template and cannot opt out of it. See `PLANTILLA-MINIMA.md`.

The earlier Canvas/OpenCode-text version was rejected for quality and
removed: a text model drawing in the browser cannot reach this level.

## How it works

1. The page posts the prompt to `/api/video` (Vercel serverless function).
2. The function appends the style bible to the prompt and calls the
   Magic Hour text-to-video API (model `ltx-2.5`, audio included), or
   image-to-video when a start image is provided. The API key lives only
   in the `MAGIC_HOUR_API_KEY` environment variable on Vercel.
3. The page polls the job status, previews the result and downloads it
   automatically when complete.

## Costs and limits (checked 2026-12-15)

- LTX-2.5: **24 credits/second at 480p** (free plan, may carry a
  watermark), 48 at 720p, 72 at 1080p (paid plans). Durations 1–60 s.
- A 60-second video at 480p costs 1,440 credits. The page shows the
  credit cost per duration and the live account balance.
- Optional `PAGE_PASSWORD` env var protects the page with an access
  code so strangers cannot spend the credits. `MAX_SECONDS`,
  `VIDEO_MODEL` and `VIDEO_RESOLUTION` env vars tune the defaults.

## Deploy

Import this repository in Vercel (no build step) and set
`MAGIC_HOUR_API_KEY` in the project environment variables. Optionally
set `PAGE_PASSWORD`. Enable Vercel Web Analytics if desired (script
already included). Bilingual EN/ES, responsive, PWA.

Built by Jon Peciña — jpecina@gmail.com
