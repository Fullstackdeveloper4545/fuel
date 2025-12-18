# Fueal Monorepo

Next.js 14 (App Router) frontend with Tailwind CSS and an Express + TypeScript API, managed in a pnpm-first workspace with npm compatibility.

## Structure
- `web` — Next.js 14 App Router + Tailwind CSS + TypeScript
- `server` — Express API in TypeScript (ready for expansion)

## Prerequisites
- Node.js 18+
- pnpm (preferred) or npm

## Setup
1) Install dependencies  
```sh
pnpm install
# or
npm install
```

2) Copy env examples and adjust values  
```sh
cp .env.example .env
cp web/.env.example web/.env
cp server/.env.example server/.env
```

## Local development
Run both apps from the repo root:
```sh
pnpm dev
# or
npm run dev
```

Run individually:
```sh
pnpm dev --filter web      # Next.js
pnpm dev --filter server   # Express
# npm alternatives:
npm run dev:web
npm run dev:server
```

## Build
```sh
pnpm build
# or
npm run build
```
Then start each app:
```sh
pnpm --filter web start
pnpm --filter server start
# npm alternatives:
npm --workspace web run start
npm --workspace server run start
```

## Production (server or VPS)
Example flow:
```sh
# Install Node and pnpm (or npm)
curl -fsSL https://get.pnpm.io/install.sh | sh -

# Install dependencies
pnpm install --frozen-lockfile

# Build web (and server if enabled)
pnpm --filter web build
pnpm --filter server build   # only if ENABLE_BACKEND=true
```

### PM2 process manager
`ecosystem.config.js` (place at repo root):
```js
module.exports = {
  apps: [
    {
      name: "fueal-web",
      cwd: "web",
      script: "pnpm",
      args: "start",
      env: {
        NODE_ENV: "production",
      },
    },
    {
      name: "fueal-server",
      cwd: "server",
      script: "pnpm",
      args: "start",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
```
Start with:
```sh
pm2 start ecosystem.config.js
pm2 save
pm2 startup   # optional to boot on restart
```

### Nginx reverse proxy (example)
Replace placeholders as needed; omit the `/api` block if backend is disabled.
```
server {
  listen 80;
  server_name _;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location /api/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

## Environment setup
- Copy `.env.example` files and fill with secrets: `cp .env.example .env`, `cp web/.env.example web/.env`, `cp server/.env.example server/.env`.
- Do **not** commit `.env` files to version control.
- Ensure `SITE_URL` matches your deployed domain; set `ENABLE_BACKEND=true` and `BACKEND_URL`/`PORT` accordingly if using the server.
- Set `EVENT_LOG_PATH` on the server if you want event logs written to disk.

## Security notes
- Keep environment files out of git; use deployment secrets managers when possible.
- Restrict Nginx/PM2 processes to non-root users.
- Rotate tokens/keys regularly and prefer HTTPS for all endpoints.

## Notes
- Tailwind is already wired in `web`; edit `web/app/page.tsx` to begin.  
- The server exposes `GET /health` for a quick sanity check.  
- Scripts prefer pnpm but fall back to npm workspace commands when pnpm is unavailable.  
- Frontend env is validated with Zod in `web/src/lib/env.ts`; set values in `web/.env` based on the example file.  
- Server env is validated in `server/src/env.ts`; set `ENABLE_BACKEND`, `SITE_URL`, `PORT`, and optional `EVENT_LOG_PATH` before running.
