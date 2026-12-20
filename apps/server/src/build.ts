#!/usr/bin/env bun

import { cp, rm } from "node:fs/promises";

import { aot } from "elysia/plugin/aot/bun";
import "varlock/auto-load";

await rm("../../dist/public", { recursive: true, force: true });
await cp("../www/dist", "../../dist/public", { recursive: true });

await Bun.build({
	entrypoints: ["src/server.ts"],
	outdir: "dist",
	target: "bun",
	plugins: [aot("src/server.ts", { target: "bun" })],
});

process.exit(0);
