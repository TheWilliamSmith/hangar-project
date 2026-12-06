# Hangar

Local project launcher. Opens any development project in VS Code or Warp in one click.

## Run with Docker

1. Copy `.env.example` to `.env` and set `PROJECTS_ROOT` to the absolute path of your projects folder.
2. Start the stack:

   ```sh
   docker compose up -d --build
   ```

3. Open http://127.0.0.1:3000.

The projects folder is mounted read-only at the same absolute path inside the container. The SQLite database lives in the `hangar-data` volume. The container runs as a non-root user with a read-only root filesystem, and the port is bound to `127.0.0.1` only.

`GET /api/health` returns `200` when the projects folder is readable, `503` otherwise.

## Development

```sh
pnpm install
pnpm dev
pnpm test
pnpm typecheck
```
