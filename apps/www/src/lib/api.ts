import { treaty } from "@elysia/eden";
import type { Api } from "@julehjerte/api";

const { api } = treaty<Api>(import.meta.env.VITE_API_ORIGIN ?? "http://localhost:8080", {
	fetch: { credentials: "include" },
});

export { api };
