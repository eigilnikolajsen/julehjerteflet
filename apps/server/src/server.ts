import { compress } from "@elysia/compress";
import { cors } from "@elysia/cors";
import { api, ensureSchema, PUBLISH_BODY_LIMIT } from "@julehjerte/api";
import { Elysia, inAotBuild } from "elysia";
import "varlock/auto-load";
import { ENV } from "varlock/env";

if (!inAotBuild()) {
	await ensureSchema();
}

const app = new Elysia()
	.use(cors({ credentials: true, origin: ENV.WWW_ORIGIN }))
	.use(compress())
	.use(api)
	.listen({ maxRequestBodySize: PUBLISH_BODY_LIMIT, port: ENV.API_PORT });

console.log(`Elysia server listening on ${app.server?.url}`);

export { app };
