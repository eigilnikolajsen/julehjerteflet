import { createHash } from "node:crypto";

import * as v from "valibot";
import { ENV } from "varlock/env";

const VOTER_COOKIE_NAME = "voter";

const VoterSessionSchema = v.object({
	scope: v.literal("voter"),
	sub: v.pipe(v.string(), v.uuid()),
	username: v.optional(v.pipe(v.string(), v.minLength(1))),
});

interface Voter {
	id: string;
	username?: string;
}

const hashIp = (ip: string): string =>
	createHash("sha256").update(ENV.IP_HASH_SALT).update("\0").update(ip).digest("hex");

const clientAddress = (
	request: Request,
	server: { requestIP: (request: Request) => { address: string } | null } | null,
): string => {
	if (ENV.DEV) {
		return server?.requestIP(request)?.address ?? "local";
	}

	const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
	return forwarded ?? server?.requestIP(request)?.address ?? "unknown";
};

const voterCookie = (
	value: string,
): {
	httpOnly: true;
	maxAge: number;
	path: "/";
	sameSite: "lax";
	secure: boolean;
	value: string;
} => ({
	httpOnly: true,
	maxAge: 60 * 60 * 24 * 365,
	path: "/",
	sameSite: "lax",
	secure: ENV.PROD,
	value,
});

const readVoter = async (
	raw: unknown,
	verify: (token: string) => Promise<unknown>,
): Promise<Voter | undefined> => {
	if (typeof raw !== "string") {
		return undefined;
	}

	const session = await verify(raw);
	if (!v.is(VoterSessionSchema, session)) {
		return undefined;
	}

	return { id: session.sub, username: session.username };
};

export { clientAddress, hashIp, readVoter, VOTER_COOKIE_NAME, voterCookie };
