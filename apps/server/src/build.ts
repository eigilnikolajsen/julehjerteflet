#!/usr/bin/env bun

import { aot } from "elysia/plugin/aot/bun";
import "varlock/auto-load";

await Bun.build({
	entrypoints: ["src/server.ts"],
	outdir: "dist",
	target: "bun",
	plugins: [aot("src/server.ts", { target: "bun" })],
});

process.exit(0);
