# Deploy the Muse production queue on the Oracle server

Purpose: the public page needs somewhere to leave prompts and pick up
finished videos. This small Node service (no dependencies) is that
mailbox. It does not generate video; Muse does, from the account 2
workspace, polling this queue.

Runs on 127.0.0.1:4130 behind nginx at `/video-jobs/`.
Secrets are chosen by Jon and typed only on the server:
`ACCESS_CODE` (what the page asks for) and `WORKER_SECRET`
(shared with the Muse workspace; never committed to the repo).

## Steps (guided hands, Oracle SSH session)

1. Check the port is free and copy `queue.mjs` to `/opt/video-jobs/`.
2. Create `/opt/video-jobs/.env` with the two secrets (chmod 600) and a
   systemd unit `video-jobs` running `node queue.mjs` with
   `EnvironmentFile=/opt/video-jobs/.env`, `WorkingDirectory=/opt/video-jobs`.
3. Add to the `mi-gps` nginx server block (backup first to
   /root/nginx-backups/, never a .bak inside sites-enabled):

   ```nginx
   location /video-jobs/ {
       proxy_pass http://127.0.0.1:4130/;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       client_max_body_size 30m;
       proxy_read_timeout 120s;
   }
   ```

4. `nginx -t` then reload; verify from outside:
   `curl https://jpecina.duckdns.org/video-jobs/health`
   must answer `{"ok":true,...}`.
5. Give the worker secret to the Muse workspace through its secure
   storage, and schedule the production loop in that account
   (see WORKER.md).
