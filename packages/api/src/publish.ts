import { createHash } from "node:crypto";

import * as v from "valibot";

import { getDb } from "./db";
import type { HeartCursor, PublishedHeart, heartPageSchema, listedHeartSchema } from "./schemas";
import { heartCursorSchema, storedHeartSchema } from "./schemas";

const PUBLISH_BODY_LIMIT = 50 * 1024;
const HOUR_LIMIT = 5;
const DAY_LIMIT = 20;
const HEART_PAGE_SIZE = 24;
const HEART_PAGE_MAX = 200;

const encodeCursor = (cursor: HeartCursor): string =>
	Buffer.from(JSON.stringify(cursor)).toString("base64url");

const parseHeartCursor = (value: string, sort: HeartCursor["sort"]): HeartCursor | undefined => {
	try {
		const parsed = v.safeParse(
			heartCursorSchema,
			JSON.parse(Buffer.from(value, "base64url").toString("utf8")),
		);
		if (!parsed.success || parsed.output.sort !== sort) {
			return undefined;
		}

		return parsed.output;
	} catch {
		return undefined;
	}
};

interface PublishResult {
	id: string;
	created: boolean;
}

type PublishLimit = "hour" | "day";

interface PublishLimited {
	limit: PublishLimit;
	max: number;
}

interface CountRow {
	ip_hour: number | string | bigint;
	ip_day: number | string | bigint;
	voter_hour: number | string | bigint;
	voter_day: number | string | bigint;
}

const contentHash = (heart: PublishedHeart["heart"], voterId: string, username: string): string =>
	createHash("sha256")
		.update(voterId)
		.update("\0")
		.update(username)
		.update("\0")
		.update(JSON.stringify(heart))
		.digest("hex");

const publishLimit = (counts: CountRow | undefined): PublishLimit | undefined => {
	if (!counts) {
		return undefined;
	}

	if (Number(counts.ip_day) >= DAY_LIMIT || Number(counts.voter_day) >= DAY_LIMIT) {
		return "day";
	}

	if (Number(counts.ip_hour) >= HOUR_LIMIT || Number(counts.voter_hour) >= HOUR_LIMIT) {
		return "hour";
	}

	return undefined;
};

const usernameTaken = async (username: string, voterId: string): Promise<boolean> => {
	const rows = await getDb()<{ taken: number }[]>`
		SELECT 1 AS taken FROM hearts
		WHERE lower(username) = lower(${username}) AND voter_id <> ${voterId}
		LIMIT 1
	`;
	return rows.length > 0;
};

const publishHeart = async (
	heart: PublishedHeart["heart"],
	username: string,
	voterId: string,
	ipHash: string,
): Promise<PublishResult | PublishLimited> => {
	const db = getDb();
	const hash = contentHash(heart, voterId, username);
	const existing = await db<{ id: string }[]>`
		SELECT id FROM hearts WHERE data = ${db.json(heart)} OR content_hash = ${hash} LIMIT 1
	`;
	const existingId = existing[0]?.id;
	if (existingId) {
		return { id: existingId, created: false };
	}

	return db.begin(async (tx) => {
		const counts = await tx<CountRow[]>`
			SELECT
				count(*) FILTER (WHERE ip_hash = ${ipHash} AND created_at > now() - interval '1 hour') AS ip_hour,
				count(*) FILTER (WHERE ip_hash = ${ipHash} AND created_at > now() - interval '1 day') AS ip_day,
				count(*) FILTER (WHERE voter_id = ${voterId} AND created_at > now() - interval '1 hour') AS voter_hour,
				count(*) FILTER (WHERE voter_id = ${voterId} AND created_at > now() - interval '1 day') AS voter_day
			FROM hearts
			WHERE ip_hash = ${ipHash} OR voter_id = ${voterId}
		`;
		const limit = publishLimit(counts[0]);
		if (limit) {
			return { limit, max: limit === "hour" ? HOUR_LIMIT : DAY_LIMIT };
		}

		const stored = await tx<{ id: string }[]>`
			SELECT id FROM hearts WHERE data = ${tx.json(heart)} LIMIT 1
		`;
		const storedId = stored[0]?.id;
		if (storedId) {
			return { id: storedId, created: false };
		}

		const id = crypto.randomUUID();
		const inserted = await tx<{ id: string }[]>`
			INSERT INTO hearts (id, data, content_hash, voter_id, ip_hash, username)
			VALUES (${id}, ${tx.json(heart)}, ${hash}, ${voterId}, ${ipHash}, ${username})
			ON CONFLICT (content_hash) DO NOTHING
			RETURNING id
		`;
		const insertedId = inserted[0]?.id;
		if (insertedId) {
			return { id: insertedId, created: true };
		}

		const again = await tx<{ id: string }[]>`
			SELECT id FROM hearts WHERE content_hash = ${hash} LIMIT 1
		`;
		const againId = again[0]?.id;
		if (!againId) {
			throw new Error("Published heart missing after conflict");
		}

		return { id: againId, created: false };
	});
};

interface HeartRow {
	id: string;
	username: string | null;
	data: unknown;
	like_count: number | string | bigint;
	liked: boolean;
	created_at: Date | string;
}

const createdAt = (value: Date | string): string =>
	value instanceof Date ? value.toISOString() : new Date(value).toISOString();

const listedHeart = (row: HeartRow): v.InferOutput<typeof listedHeartSchema> => ({
	id: row.id,
	username: row.username,
	likeCount: Number(row.like_count),
	liked: row.liked,
	createdAt: createdAt(row.created_at),
	heart: v.parse(storedHeartSchema, typeof row.data === "string" ? JSON.parse(row.data) : row.data),
});

const listHearts = async (
	sort: HeartCursor["sort"],
	limit: number,
	voterId: string,
	cursor?: HeartCursor,
): Promise<v.InferOutput<typeof heartPageSchema>> => {
	if (cursor && cursor.sort !== sort) {
		throw new Error("Cursor sort mismatch");
	}

	const pageSize = Math.min(Math.max(Math.trunc(limit), 1), HEART_PAGE_MAX);
	const db = getDb();
	const before =
		cursor?.sort === "popular"
			? db`WHERE (like_count, created_at, id) < (
					CAST(${cursor.likeCount} AS integer),
					CAST(${cursor.createdAt} AS timestamptz),
					${cursor.id}
				)`
			: cursor?.sort === "new"
				? db`WHERE (created_at, id) < (CAST(${cursor.createdAt} AS timestamptz), ${cursor.id})`
				: db``;
	const order =
		sort === "popular"
			? db`ORDER BY like_count DESC, created_at DESC, id DESC`
			: db`ORDER BY created_at DESC, id DESC`;
	const rows = await db<HeartRow[]>`
		SELECT id, username, data, like_count, created_at,
			EXISTS (
				SELECT 1 FROM likes WHERE heart_id = hearts.id AND voter_id = ${voterId}
			) AS liked
		FROM hearts
		${before}
		${order}
		LIMIT ${pageSize + 1}
	`;
	const page = rows.slice(0, pageSize).map((row) => listedHeart(row));
	const last = page.at(-1);

	return {
		hearts: page,
		nextCursor:
			rows.length > pageSize && last
				? encodeCursor(
						sort === "popular"
							? { sort, likeCount: last.likeCount, createdAt: last.createdAt, id: last.id }
							: { sort, createdAt: last.createdAt, id: last.id },
					)
				: null,
	};
};

export {
	HEART_PAGE_MAX,
	HEART_PAGE_SIZE,
	PUBLISH_BODY_LIMIT,
	listHearts,
	parseHeartCursor,
	publishHeart,
	usernameTaken,
};
