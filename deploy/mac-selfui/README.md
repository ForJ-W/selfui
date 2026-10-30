# SelfUI Mac deployment

Public endpoint: `https://selfui.shenmo.club/`

- Pangolin organization: `Shenmo`
- Site: `Mac`
- Public resource: `SelfUI`
- Target: `http://selfui:80`
- Health check: `GET /healthz`

## Layout on the Mac

```text
~/home/selfui/
├── compose.yml
├── .env
├── nginx.conf
└── html/
```

The container joins the external Docker network `pangolin`; it does not publish a host port.
Pangolin therefore reaches it by the Docker DNS name `selfui` on port `80`.

## Build and upload the site

Run from the SelfUI repository root:

```powershell
npm run build
tar -czf selfui-dist.tgz -C apps/lab/dist .
scp selfui-dist.tgz mac:/tmp/selfui-dist.tgz
ssh mac "mkdir -p ~/home/selfui/html && rm -rf ~/home/selfui/html/* && tar -xzf /tmp/selfui-dist.tgz -C ~/home/selfui/html"
```

Copy `compose.yml`, `.env.example` as `.env`, and `nginx.conf` into `~/home/selfui`, then run:

```bash
cd ~/home/selfui
docker compose up -d --pull never
docker compose ps
docker exec selfui curl -fsS http://127.0.0.1/healthz
```

The host deliberately has no published port. Use `docker exec` or another temporary container on the `pangolin` network for internal smoke tests.

## Pangolin target

Create a public HTTP resource named `SelfUI` for `selfui.shenmo.club`, add a target on the `Mac` site with:

```text
scheme: http
host:   selfui
port:   80
health: GET /healthz
```

Expected public checks:

```bash
curl -fsS https://selfui.shenmo.club/healthz
curl -fsSI https://selfui.shenmo.club/
```
