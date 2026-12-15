// Video generation proxy: page -> this function -> Magic Hour (video model).
// The API key lives only in the MAGIC_HOUR_API_KEY environment variable
// on Vercel; it never reaches the browser.
//
// Every prompt sent from the page is wrapped server-side with the minimum
// quality template (STYLE_BIBLE): 3D family-film animation in the style of
// the reference short "La llave del faro". The page cannot opt out of it.

const STYLE_BIBLE = [
  "STYLE (minimum quality template, always apply): high-quality 3D animated",
  "family film, like a modern animated feature short. Characters with real",
  "volume, expressive faces, believable hands, textured hair and clothing,",
  "soft materials and subsurface-looking skin. Cinematic camera always in",
  "motion: tracking shots, crane moves and parallax, never a static postcard.",
  "Directed lighting that evolves through the scene: warm golden hour into",
  "sunset orange, deep blue hour and night, with practical light sources",
  "(lamps, windows, moonlight) and soft shadows. Rich depth: foreground,",
  "subject and background all readable. Warm palette against cool blues.",
  "Consistent characters across the whole video: same faces, same dominant",
  "clothing colours, same props in every shot. Light orchestral adventure",
  "music and natural ambience. No text, no subtitles, no watermark,",
  "no flat 2D illustration, no slideshow, no morphing faces."
].join(" ");

const API = "https://api.magichour.ai/v1";

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(obj));
}

async function mh(path, options) {
  const key = process.env.MAGIC_HOUR_API_KEY;
  if (!key) {
    const e = new Error("MAGIC_HOUR_API_KEY is not set on the server");
    e.status = 503;
    throw e;
  }
  const res = await fetch(API + path, {
    ...options,
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      ...(options && options.headers ? options.headers : {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(
      (data && (data.message || data.error)) || ("Magic Hour error " + res.status)
    );
    e.status = res.status;
    throw e;
  }
  return data;
}

function checkPassword(req) {
  const expected = process.env.PAGE_PASSWORD;
  if (!expected) return true;
  return req.headers["x-page-password"] === expected;
}

async function uploadImage(image) {
  // image: { dataUrl, name } -> returns Magic Hour file_path
  const m = /^data:image\/([a-z0-9.+-]+);base64,(.+)$/i.exec(image.dataUrl || "");
  if (!m) throw new Error("Invalid image data");
  let ext = m[1].toLowerCase().replace("jpeg", "jpg");
  if (!["png", "jpg", "webp", "avif", "bmp", "tiff"].includes(ext)) ext = "png";
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > 8 * 1024 * 1024) throw new Error("Image too large (max 8 MB)");
  const urls = await mh("/files/upload-urls", {
    method: "POST",
    body: JSON.stringify({ items: [{ type: "image", extension: ext }] })
  });
  const item = urls.items && urls.items[0];
  if (!item || !item.upload_url || !item.file_path)
    throw new Error("Could not get an upload URL for the image");
  const put = await fetch(item.upload_url, {
    method: "PUT",
    headers: { "Content-Type": "application/octet-stream" },
    body: bytes
  });
  if (!put.ok) throw new Error("Image upload failed (" + put.status + ")");
  return item.file_path;
}

module.exports = async (req, res) => {
  try {
    if (!checkPassword(req)) return send(res, 401, { error: "Wrong or missing access code" });

    if (req.method === "GET") {
      const url = new URL(req.url, "http://localhost");
      if (url.searchParams.get("account")) {
        const acc = await mh("/account", { method: "GET" });
        return send(res, 200, { credits: acc.credits, tier: acc.tier });
      }
      const id = url.searchParams.get("id");
      if (!id) return send(res, 400, { error: "Missing id" });
      const project = await mh("/video-projects/" + encodeURIComponent(id), { method: "GET" });
      return send(res, 200, {
        status: project.status,
        credits_charged: project.credits_charged,
        downloads: project.downloads || []
      });
    }

    if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const prompt = String(body.prompt || "").trim().slice(0, 1200);
    if (!prompt) return send(res, 400, { error: "Empty prompt" });
    const maxSeconds = Math.min(60, parseInt(process.env.MAX_SECONDS || "60", 10) || 60);
    const duration = Math.max(3, Math.min(maxSeconds, Math.round(+body.duration || 10)));
    const aspect = ["16:9", "9:16", "1:1"].includes(body.aspect) ? body.aspect : "16:9";
    const model = process.env.VIDEO_MODEL || "ltx-2.5";
    const resolution = process.env.VIDEO_RESOLUTION || "480p";
    const finalPrompt = STYLE_BIBLE + "\n\nSCENE REQUEST: " + prompt;

    let created;
    if (body.image && body.image.dataUrl) {
      const imagePath = await uploadImage(body.image);
      const assets = { image_file_path: imagePath };
      if (body.endImage && body.endImage.dataUrl)
        assets.end_image_file_path = await uploadImage(body.endImage);
      created = await mh("/image-to-video", {
        method: "POST",
        body: JSON.stringify({
          name: prompt.slice(0, 60),
          end_seconds: duration,
          model,
          resolution,
          audio: true,
          assets,
          style: { prompt: finalPrompt }
        })
      });
    } else {
      created = await mh("/text-to-video", {
        method: "POST",
        body: JSON.stringify({
          name: prompt.slice(0, 60),
          end_seconds: duration,
          aspect_ratio: aspect,
          model,
          resolution,
          audio: true,
          style: { prompt: finalPrompt }
        })
      });
    }
    return send(res, 200, {
      id: created.id,
      credits_charged: created.credits_charged,
      model,
      resolution,
      duration
    });
  } catch (e) {
    return send(res, e.status || 500, { error: e.message || "Server error" });
  }
};

module.exports.STYLE_BIBLE = STYLE_BIBLE;
