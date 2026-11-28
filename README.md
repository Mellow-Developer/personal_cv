# Interactive CV

Static interactive CV for **Erfan Ghasemi**: a Three.js scene (`index.html` + `style.css` + `data.js` + `giant_robot.glb`) with no build step and no Node/npm dependency.

## Prerequisites

- **Python 3** (for the included local server: `python3 -m http.server`)
- A modern browser (Chrome recommended)
- Network access on first load (Three.js is loaded from `unpkg.com`)

Optional: any other static file server (nginx, Caddy, `npx serve`, etc.) if you prefer not to use Python.

## Run locally

From the project root:

```bash
./serve.sh
```

That starts a static server on **port 8080** and prints:

```text
Open http://localhost:8080
```

Then open the app:

```bash
open -a "Google Chrome" http://localhost:8080
```

Or visit [http://localhost:8080](http://localhost:8080) in any browser.

Equivalent one-liner without the script:

```bash
python3 -m http.server 8080
```

Serve over HTTP (not `file://`) so modules/assets and CORS-sensitive loads behave correctly. The `.glb` model is large (~40MB); the first load may take a few seconds.

### Project layout (what gets served)

| Path | Role |
|------|------|
| `index.html` | App shell + Three.js scene logic |
| `style.css` | Styles |
| `data.js` | CV content |
| `giant_robot.glb` | 3D model |
| `favicon.png`, `icons/`, `manifest.json` | Icons / PWA manifest |
| `serve.sh` | Local static server helper |

## Build for production

There is **no compile or bundling step**. Production “build” is the same set of files you already have in the repo root.

If you want a clean deploy directory:

```bash
mkdir -p dist
cp index.html style.css data.js favicon.png manifest.json giant_robot.glb dist/
cp -R icons dist/
```

No environment variables are required.

## Deploy on a server

This is a **static site**. Point any static host or reverse proxy at the project root (or the `dist/` copy above).

### Option A — Static hosting / CDN

Upload the files to GitHub Pages, Netlify, Cloudflare Pages, S3 + CloudFront, or similar. Set the published directory to the folder that contains `index.html`.

Examples:

- **Netlify / Cloudflare Pages**: publish directory = repo root (or `dist/`); no build command.
- **GitHub Pages**: serve from `/` (or `/docs` if you move files there); no Action build required unless you choose to copy into `dist/`.

### Option B — nginx (or similar) as reverse proxy / static root

```nginx
server {
    listen 80;
    server_name cv.example.com;
    root /var/www/interactive_cv;   # folder containing index.html
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Optional: longer cache for the large model
    location = /giant_robot.glb {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

Terminate TLS at nginx/Caddy/your load balancer as usual.

### Option C — Keep a simple Node/Python process

On a VPS you can run any static server in the foreground or under systemd/supervisor, for example:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then reverse-proxy port 8080 from nginx/Caddy. Prefer a dedicated static server in production rather than Python’s built-in module if you expect real traffic.

### Notes

- **No env vars** are read by the app.
- **CDN dependency**: `index.html` loads Three.js from `https://unpkg.com/three@0.128.0/...`. Offline or locked-down networks need those scripts vendored locally and the `<script src>` tags updated.
- **MIME types**: ensure `.glb` is served as `model/gltf-binary` (or `application/octet-stream`). Most static servers handle this fine.
- **HTTPS**: recommended in production so the browser can use modern APIs without mixed-content issues if you later add more assets.

## License / content

Personal CV project; update `data.js` to change content without touching the scene code.

### Third-party credits & IP notes

- **3D model** (`giant_robot.glb`): "Iron Giant" by [sanyaork](https://sketchfab.com/sanyaork) on Sketchfab, licensed [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Attribution is shown in the page footer and kept in the GLB metadata; the licence is **non-commercial**, so this site must not be monetised or used to promote paid services. The character itself is a Warner Bros. property; this is an unofficial fan tribute with no affiliation or endorsement. The character name is deliberately not used in the page title, icons, or file names. If the site is ever used commercially, replace the model with an original or properly licensed one.
- **Icons / favicon**: original monogram created for this project.
- **Train props** (`assets/train/`): original work for this project.
- **App icons** (`assets/apps/`): icons of apps the author worked on; trademarks belong to their respective owners and are shown only to describe the author's work.
- **Three.js** (MIT) is loaded from unpkg.

### Caching & mobile

- **Model quality**: the shipped `giant_robot.glb` is kept at full quality (~42 MB). Do not lossy-compress it for hosting.
- **Loading screen**: tracks real download progress (percent + MB). The first visit downloads the model; a service worker (`sw.js`) then keeps it on-device so later visits skip the big fetch. HTML/CSS/JS stay network-first so updates still land.
- **Host headers**: `_headers` sets long `Cache-Control` for the model on Netlify / Cloudflare Pages. GitHub Pages ignores that file; the service worker still covers repeat visits there.
- **Mobile**: viewport + safe-area aware UI, bottom-sheet dialogs under 720px, touch gestures via OrbitControls (`touch-action: none` on the canvas). Scene shadow map / DPR are lowered on coarse pointers for smoother FPS; the model itself is unchanged.
