import { defineRailway, github, postgres, preserve, project, service } from "railway/iac";

export default defineRailway(() => {
	const db = postgres("postgres");

	const web = service("julehjerteflet", {
		source: github("eigilnikolajsen/julehjerteflet", { branch: "main", checkSuites: false }),
		build: "vpr build",
		start: "./node_modules/.bin/varlock run -- ./node_modules/.bin/bun apps/server/src/server.ts",
		replicas: { "europe-west4-drams3a": 1 },
		env: {
			ADMIN_PASSWORD: preserve(),
			AUTH_SECRET: preserve(),
			DATABASE_URL: db.env.DATABASE_URL,
			IP_HASH_SALT: preserve(),
		},
	});

	return project("Julehjerteflet", { resources: [db, web], environments: ["production"] });
});
