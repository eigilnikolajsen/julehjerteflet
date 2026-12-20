import { cors } from "@elysia/cors";
import "varlock/auto-load";
import { ENV } from "varlock/env";

import { api, PUBLISH_BODY_LIMIT } from "./api";
import { ensureSchema } from "./db";

await ensureSchema();

const app = api
	.use(cors({ credentials: true, origin: ENV.DEV ? ENV.WWW_DEVELOPMENT_ORIGIN : undefined }))
	.listen({ maxRequestBodySize: PUBLISH_BODY_LIMIT, port: ENV.API_PORT });

console.log(`  ➜  Dev server running on ${app.server?.url}`);
