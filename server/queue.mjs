// Muse video production queue.
// The public page posts prompts here; the Muse workspace (account 2)
// polls for jobs, produces the video with Muse's own video production,
// uploads the finished MP4 back, and the page downloads it automatically.
//
// No dependencies. Run: ACCESS_CODE=... WORKER_SECRET=... node queue.mjs
// Listens on 127.0.0.1:4130 by default; nginx exposes it as /video-jobs/.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFile } from "node:child_process";

const PORT = parseInt(process.env.PORT || "4130", 10);
const DATA = process.env.DATA_DIR || path.join(process.cwd(), "data");
const ACCESS_CODE = process.env.ACCESS_CODE || "";
const WORKER_SECRET = process.env.WORKER_SECRET || "";
fs.mkdirSync(path.join(DATA, "files"), { recursive: true });
const DB = path.join(DATA, "jobs.json");

function load() {
  try { return JSON.parse(fs.readFileSync(DB, "utf8")); } catch { return []; }
}
function save(jobs) { fs.writeFileSync(DB, JSON.stringify(jobs, null, 2)); }
function send(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}
function body(req, limit = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on("data", c => {
      size += c.length;
      if (size > limit) { reject(new Error("Body too large")); req.destroy(); }
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
function makeThumb(id) {
  const src = path.join(DATA, "files", id + ".mp4");
  const dst = path.join(DATA, "files", id + ".jpg");
  if (!fs.existsSync(src) || fs.existsSync(dst)) return;
  execFile("ffmpeg", ["-y", "-ss", "1", "-i", src, "-frames:v", "1",
    "-vf", "scale=480:-1", dst], () => {});
}
for (const f of fs.readdirSync(path.join(DATA, "files")))
  if (f.endsWith(".mp4")) makeThumb(f.slice(0, -4));
const isWorker = req =>
  WORKER_SECRET && req.headers["x-worker-secret"] === WORKER_SECRET;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Worker-Secret");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, "http://localhost");
  const parts = url.pathname.split("/").filter(Boolean);
  try {
    if (req.method === "GET" && url.pathname === "/health")
      return send(res, 200, { ok: true, service: "muse-video-queue" });

    // Page: create a job
    if (req.method === "POST" && url.pathname === "/jobs") {
      const data = JSON.parse((await body(req)).toString("utf8") || "{}");
      if (ACCESS_CODE && data.code !== ACCESS_CODE)
        return send(res, 401, { error: "Wrong or missing access code" });
      const prompt = String(data.prompt || "").trim().slice(0, 6000);
      if (!prompt) return send(res, 400, { error: "Empty prompt" });
      const job = {
        id: crypto.randomBytes(6).toString("hex"),
        prompt,
        duration: Math.max(5, Math.min(60, Math.round(+data.duration || 10))),
        aspect: ["16:9", "9:16", "1:1"].includes(data.aspect) ? data.aspect : "16:9",
        images: Array.isArray(data.images) ? data.images.slice(0, 2) : [],
        status: "queued",
        createdAt: new Date().toISOString(),
        downloadUrl: null,
        error: null
      };
      const jobs = load(); jobs.push(job); save(jobs);
      return send(res, 201, { id: job.id, status: job.status });
    }

    // Page: library of every generated video
    if (req.method === "GET" && url.pathname === "/library") {
      const base = "https://" + (req.headers.host || "jpecina.duckdns.org");
      const videos = load()
        .filter(j => j.status === "complete")
        .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""))
        .map(j => ({
          id: j.id, prompt: j.prompt, duration: j.duration, aspect: j.aspect,
          createdAt: j.createdAt, completedAt: j.completedAt,
          downloadUrl: base + "/video-jobs/files/" + j.id + ".mp4",
          thumbUrl: base + "/video-jobs/files/" + j.id + ".jpg"
        }));
      return send(res, 200, { videos });
    }

    // Worker: claim the oldest queued job (full payload incl. images)
    if (req.method === "GET" && url.pathname === "/jobs/next") {
      if (!isWorker(req)) return send(res, 401, { error: "Worker secret required" });
      const jobs = load();
      const job = jobs.find(j => j.status === "queued");
      if (!job) return send(res, 200, { job: null });
      job.status = "producing"; job.claimedAt = new Date().toISOString(); save(jobs);
      return send(res, 200, { job });
    }

    // Worker: upload the finished MP4 (raw bytes)
    if (req.method === "PUT" && parts[0] === "jobs" && parts[2] === "result") {
      if (!isWorker(req)) return send(res, 401, { error: "Worker secret required" });
      const jobs = load();
      const job = jobs.find(j => j.id === parts[1]);
      if (!job) return send(res, 404, { error: "Job not found" });
      const bytes = await body(req, 200 * 1024 * 1024);
      const file = job.id + ".mp4";
      fs.writeFileSync(path.join(DATA, "files", file), bytes);
      job.status = "complete";
      job.completedAt = new Date().toISOString();
      job.downloadUrl = "/video-jobs/files/" + file;
      save(jobs); makeThumb(job.id);
      return send(res, 200, { ok: true, downloadUrl: job.downloadUrl });
    }

    // Worker: mark a job failed
    if (req.method === "POST" && parts[0] === "jobs" && parts[2] === "fail") {
      if (!isWorker(req)) return send(res, 401, { error: "Worker secret required" });
      const data = JSON.parse((await body(req)).toString("utf8") || "{}");
      const jobs = load();
      const job = jobs.find(j => j.id === parts[1]);
      if (!job) return send(res, 404, { error: "Job not found" });
      job.status = "error"; job.error = String(data.error || "Production failed");
      save(jobs);
      return send(res, 200, { ok: true });
    }

    // Page: poll one job (no prompt/images leaked back)
    if (req.method === "GET" && parts[0] === "jobs" && parts[1]) {
      const job = load().find(j => j.id === parts[1]);
      if (!job) return send(res, 404, { error: "Job not found" });
      const base = "https://" + (req.headers.host || "jpecina.duckdns.org");
      return send(res, 200, {
        id: job.id, status: job.status, error: job.error,
        downloadUrl: job.downloadUrl ? base + job.downloadUrl : null
      });
    }

    // Finished videos
    if (req.method === "GET" && parts[0] === "files" && parts[1]) {
      const file = path.join(DATA, "files", path.basename(parts[1]));
      if (!fs.existsSync(file)) return send(res, 404, { error: "File not found" });
      res.writeHead(200, {
        "Content-Type": file.endsWith(".jpg") ? "image/jpeg" : "video/mp4",
        "Access-Control-Allow-Origin": "*",
        ...(file.endsWith(".jpg") ? {} : { "Content-Disposition": 'attachment; filename="video.mp4"' })
      });
      return fs.createReadStream(file).pipe(res);
    }

    return send(res, 404, { error: "Not found" });
  } catch (e) {
    return send(res, 500, { error: e.message || "Server error" });
  }
});

server.listen(PORT, "127.0.0.1", () =>
  console.log("muse-video-queue on 127.0.0.1:" + PORT));
