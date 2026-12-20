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
	const julehjerteflet = service("julehjerteflet", {
		source: github("eigilnikolajsen/julehjerteflet", { branch: "main", checkSuites: false }),
		build: { buildCommand: "vpr build", buildEnvironment: "V3", builder: "RAILPACK" },
		start: "./node_modules/.bin/varlock run -- ./node_modules/.bin/bun apps/server/dist/server.js",
		replicas: { "europe-west4-drams3a": 1 },
		domains: ["julehjerteflet.dk"],
		networking: { privateNetworkEndpoint: "julehjerter" },
		env: {
			ADMIN_PASSWORD: preserve(),
			AUTH_SECRET: preserve(),
			DATABASE_URL: preserve(),
			IP_HASH_SALT: preserve(),
		},
	});

	return project("Julehjerteflet", {
		resources: [postgresDatabase, julehjerteflet, postgresVolumeAdG1],
	});
});
