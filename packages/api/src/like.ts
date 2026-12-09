import { getDb } from "./db";

const HEART_LIMIT = 3;
const HOUR_LIMIT = 30;

interface LikeResult {
	kind: "ok";
	likeCount: number;
	liked: boolean;
}

interface Limited {
	kind: "limited";
}

interface Missing {
	kind: "missing";
}

interface CountRow {
	on_heart: number | string | bigint;
	recent: number | string | bigint;
}

const likeHeart = async (
	heartId: string,
	voterId: string,
	ipHash: string,
): Promise<LikeResult | Limited | Missing> => {
	const db = getDb();

	return db.begin(async (tx) => {
		const hearts = await tx<{ like_count: number | string | bigint }[]>`
			SELECT like_count FROM hearts WHERE id = ${heartId}
		`;
		const [heart] = hearts;
		if (!heart) {
			return { kind: "missing" };
		}

		const already = await tx<{ heart_id: string }[]>`
			SELECT heart_id FROM likes WHERE heart_id = ${heartId} AND voter_id = ${voterId}
		`;
		if (already[0]) {
			const removed = await tx<{ heart_id: string }[]>`
				DELETE FROM likes WHERE heart_id = ${heartId} AND voter_id = ${voterId}
				RETURNING heart_id
			`;
			if (!removed[0]) {
				return { kind: "ok", likeCount: Number(heart.like_count), liked: false };
			}

			const updated = await tx<{ like_count: number | string | bigint }[]>`
				UPDATE hearts
				SET like_count = GREATEST(like_count - 1, 0)
				WHERE id = ${heartId}
				RETURNING like_count
			`;
			return { kind: "ok", likeCount: Number(updated[0]?.like_count), liked: false };
		}

		const counts = await tx<CountRow[]>`
			SELECT
				count(*) FILTER (WHERE heart_id = ${heartId}) AS on_heart,
				count(*) FILTER (WHERE created_at > now() - interval '1 hour') AS recent
			FROM likes
			WHERE ip_hash = ${ipHash}
		`;
		const [count] = counts;
		if (count && (Number(count.on_heart) >= HEART_LIMIT || Number(count.recent) >= HOUR_LIMIT)) {
			return { kind: "limited" };
		}

		const inserted = await tx<{ heart_id: string }[]>`
			INSERT INTO likes (heart_id, voter_id, ip_hash)
			VALUES (${heartId}, ${voterId}, ${ipHash})
			ON CONFLICT DO NOTHING
			RETURNING heart_id
		`;
		if (!inserted[0]) {
			const current = await tx<{ like_count: number | string | bigint }[]>`
				SELECT like_count FROM hearts WHERE id = ${heartId}
			`;
			return {
				kind: "ok",
				likeCount: Number(current[0]?.like_count ?? heart.like_count),
				liked: true,
			};
		}

		const updated = await tx<{ like_count: number | string | bigint }[]>`
			UPDATE hearts SET like_count = like_count + 1 WHERE id = ${heartId} RETURNING like_count
		`;
		return { kind: "ok", likeCount: Number(updated[0]?.like_count), liked: true };
	});
};

export { likeHeart };
