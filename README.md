# Julehjerte

Julehjerte is a web app for drawing woven paper Christmas hearts.

## Setup

Install [Vite+](https://vite.plus) if it is missing, then install dependencies.

```bash
curl -fsSL https://vite.plus | VP_NODE_MANAGER=yes bash
. "$HOME/.vite-plus/env"
vp install
```

Start a local Postgres container. Development uses `postgresql://julehjerter:julehjerter@localhost:5432/julehjerter`.

```bash
docker start julehjerter-postgres || docker run -d --name julehjerter-postgres \
	-e POSTGRES_USER=julehjerter \
	-e POSTGRES_PASSWORD=julehjerter \
	-e POSTGRES_DB=julehjerter \
	-p 5432:5432 \
	postgres:17
until docker exec julehjerter-postgres pg_isready -U julehjerter; do sleep 1; done
```

`AUTH_SECRET` and `ADMIN_PASSWORD` are required. This writes the same generated values to `.env.local`, `packages/api/.env.local`, and `apps/server/.env.local`.

```bash
file=$(mktemp)
{
	printf 'AUTH_SECRET=%s\n' "$(openssl rand -hex 32)"
	printf 'ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 16)"
} > "$file"
cp "$file" .env.local packages/api/.env.local apps/server/.env.local
rm "$file"
```

## Development

```bash
vp run dev
```

Open http://localhost:3535. The API listens on port 8080 and creates its tables when it starts.

## Production

```bash
vp run build
vp run start
```
