# Muse production worker (account 2 workspace)

This is how a prompt sent through the public page becomes a video made
only with Muse's own video production. No external video service.

## Loop (scheduled run in this Muse account)

1. `GET https://jpecina.duckdns.org/video-jobs/jobs/next` with header
   `X-Worker-Secret` (secret kept in this workspace, never in the repo).
   If `job` is null, end quietly.
2. Read the job: `prompt`, `duration` (5–60 s), `aspect`, `images`
   (0–2 reference images as data URLs; save them to files first).
3. Produce the video with Muse Video, applying the minimum quality
   template in `../PLANTILLA-MINIMA.md` to every clip prompt:
   3D family-film animation, consistent expressive characters,
   cinematic moving camera, golden-hour to night lighting, orchestral
   adventure music, no flat 2D, no slideshow, no text.
   Clips are ~10 s each, at most 6 per run; stitch with FFmpeg to the
   requested duration, keeping the synthesized audio.
4. Review frames from every clip before stitching; regenerate any clip
   that breaks characters or quality instead of accepting it.
5. Upload the finished MP4:
   `PUT https://jpecina.duckdns.org/video-jobs/jobs/<id>/result`
   with the worker secret header and the raw MP4 bytes.
   On failure: `POST .../jobs/<id>/fail` with `{"error": "..."}`.
6. The page polls the job and downloads the file automatically.

## Rules

- One job per run; the schedule picks up the next one.
- Never invent a different engine. If Muse Video is unavailable in a
  run, fail the job honestly instead of substituting another service.
- Report to Jon only on failure or when he asks; completed jobs are
  delivered through the page itself.

## Consistencia (requisito principal)

Seguir el protocolo de consistencia de ../PLANTILLA-MINIMA.md: hoja de
personaje antes de cualquier clip, la misma referencia de imagen en
todos los clips, encadenar el último fotograma de cada clip al
siguiente, verificar cada clip contra la hoja y regenerar el que se
desvíe. Nunca entregar un vídeo donde el personaje cambie entre clips.

## Consistencia (requisito principal)

Seguir el protocolo de consistencia de ../PLANTILLA-MINIMA.md: hoja de
personaje antes de cualquier clip, la misma referencia de imagen en
todos los clips, encadenar el último fotograma de cada clip al
siguiente, verificar cada clip contra la hoja y regenerar el que se
desvíe. Nunca entregar un vídeo donde el personaje cambie entre clips.
