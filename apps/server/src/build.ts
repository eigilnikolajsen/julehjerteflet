#!/usr/bin/env bun

import { cp, rm } from "node:fs/promises";

await rm("../../dist/public", { recursive: true, force: true });
await cp("../www/dist", "../../dist/public", { recursive: true });
