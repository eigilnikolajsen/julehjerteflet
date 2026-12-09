import { treaty } from "@elysia/eden";
import type { Api } from "@julehjerte/api";

const { api } = treaty<Api>(
	import.meta.env.DEV ? "http://localhost:8080" : "https://julehjerteflet.dk",
	{ fetch: { credentials: "include" } },
);

export { api };
