import * as v from "valibot";

const idSchema = v.pipe(v.string(), v.minLength(1), v.maxLength(64));

type Point = v.InferOutput<typeof pointSchema>;
const pointSchema = v.object({
	id: idSchema,
	type: v.union([v.literal("start"), v.literal("to"), v.literal("cp1"), v.literal("cp2")]),
	x: v.pipe(v.number(), v.finite()),
	y: v.pipe(v.number(), v.finite()),
});

const lineCommandSchema = v.object({ type: v.literal("L"), to: pointSchema });

type CurveCommand = v.InferOutput<typeof curveCommandSchema>;
const curveCommandSchema = v.object({
	type: v.literal("C"),
	cp1: pointSchema,
	cp2: pointSchema,
	to: pointSchema,
});

type Command = v.InferOutput<typeof commandSchema>;
const commandSchema = v.union([lineCommandSchema, curveCommandSchema]);

const colorSchema = v.pipe(v.string(), v.minLength(1), v.maxLength(32));
const usernameSchema = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(12));

type Line = v.InferOutput<typeof lineSchema>;
const lineSchema = v.object({
	id: idSchema,
	right: v.optional(v.boolean(), false),
	start: pointSchema,
	commands: v.pipe(v.array(commandSchema), v.maxLength(100)),
});

// Missing keys are filled here. Add a new stored field on this object.
const storedHeartSchema = v.object({
	asymmetrical: v.optional(v.boolean(), false),
	colorLeft: colorSchema,
	colorRight: colorSchema,
	invert: v.optional(v.boolean(), false),
	flipRight: v.optional(v.boolean(), true),
	lines: v.array(lineSchema),
});

type Heart = v.InferOutput<typeof heartSchema>;
const heartSchema = v.object({
	id: idSchema,
	...storedHeartSchema.entries,
	lines: v.pipe(v.array(lineSchema), v.maxLength(100)),
});

// Eden types a response from the schema input. `required` makes that input the defaulted output.
const lineResponseSchema = v.required(lineSchema);
const storedHeartResponseSchema = v.required(
	v.object({ ...storedHeartSchema.entries, lines: v.array(lineResponseSchema) }),
);

const listedHeartSchema = v.object({
	id: v.string(),
	username: v.nullable(v.string()),
	likeCount: v.number(),
	liked: v.boolean(),
	createdAt: v.string(),
	heart: storedHeartResponseSchema,
});

type HeartPage = v.InferOutput<typeof heartPageSchema>;
const heartPageSchema = v.object({
	hearts: v.array(listedHeartSchema),
	nextCursor: v.nullable(v.string()),
});

type HeartCursor = v.InferOutput<typeof heartCursorSchema>;
const heartCursorSchema = v.variant("sort", [
	v.object({
		sort: v.literal("new"),
		createdAt: v.pipe(v.string(), v.isoTimestamp()),
		id: idSchema,
	}),
	v.object({
		sort: v.literal("popular"),
		likeCount: v.pipe(v.number(), v.integer(), v.minValue(0)),
		createdAt: v.pipe(v.string(), v.isoTimestamp()),
		id: idSchema,
	}),
]);

type PublishedHeart = v.InferOutput<typeof publishBodySchema>;
const publishBodySchema = v.pipe(
	v.object({
		username: v.optional(usernameSchema),
		...heartSchema.entries,
		lines: v.pipe(v.array(lineSchema), v.minLength(1), v.maxLength(100)),
	}),
	v.transform(({ username, id: _id, ...heart }) => ({
		username,
		heart: v.parse(storedHeartSchema, heart),
	})),
);

export {
	heartCursorSchema,
	heartPageSchema,
	heartSchema,
	idSchema,
	lineSchema,
	listedHeartSchema,
	publishBodySchema,
	storedHeartSchema,
	usernameSchema,
};
export type { Command, CurveCommand, Heart, HeartCursor, HeartPage, Line, Point, PublishedHeart };
