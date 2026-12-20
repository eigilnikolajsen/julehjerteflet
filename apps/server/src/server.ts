import { fileURLToPath } from "node:url";

import { compress } from "@elysia/compress";
import { cors } from "@elysia/cors";
import { staticPlugin } from "@elysia/static";
import { api, ensureSchema, PUBLISH_BODY_LIMIT } from "@julehjerte/api";
import { Elysia, inAotBuild } from "elysia";
import "varlock/auto-load";
import { ENV } from "varlock/env";

const publicDir = fileURLToPath(new URL("../../../dist/public", import.meta.url));

if (!inAotBuild()) {
	await ensureSchema();
}

const app = new Elysia()
	.use(cors({ credentials: true, origin: ENV.DEV ? ENV.WWW_DEVELOPMENT_ORIGIN : undefined }))
	.use(compress())
	.use(api)
	.use(staticPlugin({ assets: publicDir, prefix: "/", alwaysStatic: true }))
	.listen({ maxRequestBodySize: PUBLISH_BODY_LIMIT, port: ENV.API_PORT });

console.log(`Elysia server listening on ${app.server?.url}`);

export { app };
