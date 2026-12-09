import type { Heart, Line, Point } from "@julehjerte/api/schemas";
import { heartSchema, lineSchema } from "@julehjerte/api/schemas";
import * as v from "valibot";

import { SIZE } from "./const";

const createHeart = (heart: Omit<Heart, "id">): Heart =>
	v.parse(heartSchema, { ...heart, id: crypto.randomUUID() } satisfies Heart);

const createPoint = (point: Omit<Point, "id">): Point => ({ ...point, id: crypto.randomUUID() });

const createLine = (line: Omit<Line, "id">): Line =>
	v.parse(lineSchema, { ...line, id: crypto.randomUUID() } satisfies Line);

const DEFAULT_HEART = {
	id: crypto.randomUUID(),
	colorLeft: "#d10f0f",
	colorRight: "#ffffff",
	asymmetrical: false,
	flipRight: true,
	invert: false,
	lines: [
		createLine({
			start: createPoint({ type: "start", x: SIZE / 3, y: 0 }),
			right: false,
			commands: [{ type: "L", to: createPoint({ type: "to", x: SIZE / 3, y: SIZE }) }],
		}),
		createLine({
			start: createPoint({ type: "start", x: (SIZE / 3) * 2, y: 0 }),
			right: false,
			commands: [{ type: "L", to: createPoint({ type: "to", x: (SIZE / 3) * 2, y: SIZE }) }],
		}),
	],
} satisfies Heart;

export { createHeart, createLine, createPoint, DEFAULT_HEART };
