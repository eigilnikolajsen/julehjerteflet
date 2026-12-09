import { getDb } from "./db";

const deleteHeart = async (heartId: string): Promise<boolean> => {
	const db = getDb();

	return db.begin(async (tx) => {
		await tx`DELETE FROM likes WHERE heart_id = ${heartId}`;
		const deleted = await tx<{ id: string }[]>`
			DELETE FROM hearts WHERE id = ${heartId} RETURNING id
		`;
		return deleted[0] !== undefined;
	});
};

export { deleteHeart };
