import { defineRailway, github, postgres, preserve, project, service, volume } from "railway/iac";

export default defineRailway(() => {
	const postgresDatabase = postgres("postgres", {
		region: "europe-west4-drams3a",
		volume: { allowOnlineResize: true, region: "europe-west4-drams3a", sizeMB: 5000 },
	});
	postgresDatabase.deploy = { multiRegionConfig: { "europe-west4-drams3a": { numReplicas: 1 } } };
	const postgresVolumeAdG1 = volume("postgres-volume-adG1", {
		alerts: { usage: { "100": {}, "80": {}, "95": {} } },
		allowOnlineResize: true,
		region: "europe-west4-drams3a",
		sizeMB: 5000,
	});
	const source = github("eigilnikolajsen/julehjerteflet", { branch: null, checkSuites: false });
	const www = service("julehjerteflet", {
		source,
		build: {
			buildCommand: "vp run -F @julehjerte/www build",
			buildEnvironment: "V3",
			builder: "RAILPACK",
		},
		cdn: { enabled: true },
		replicas: { "europe-west4-drams3a": 1 },
		networking: { privateNetworkEndpoint: "julehjerter" },
		env: {
			RAILPACK_SPA_OUTPUT_DIR: "apps/www/dist",
			VITE_API_ORIGIN: `https://\${{api.RAILWAY_PUBLIC_DOMAIN}}`,
		},
	});
	const api = service("api", {
		source,
		build: {
			buildCommand: "vp run -F @julehjerte/server build",
			buildEnvironment: "V3",
			builder: "RAILPACK",
		},
		start: "./node_modules/.bin/varlock run -- bun apps/server/dist/server.js",
		replicas: { "europe-west4-drams3a": 1 },
		env: {
			ADMIN_PASSWORD: preserve(),
			AUTH_SECRET: preserve(),
			DATABASE_URL: postgresDatabase.env.DATABASE_URL,
			IP_HASH_SALT: preserve(),
			WWW_ORIGIN: `https://\${{julehjerteflet.RAILWAY_PUBLIC_DOMAIN}}`,
		},
	});

	return project("Julehjerteflet", { resources: [postgresDatabase, www, api, postgresVolumeAdG1] });
});
