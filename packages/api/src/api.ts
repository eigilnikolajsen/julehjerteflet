import { jwt } from "@elysia/jwt";
import { Elysia } from "elysia";
import * as v from "valibot";
import { ENV } from "varlock/env";

import { deleteHeart } from "./delete";
import { likeHeart } from "./like";
import {
	HEART_PAGE_MAX,
	HEART_PAGE_SIZE,
	listHearts,
	parseHeartCursor,
	publishHeart,
	usernameTaken,
} from "./publish";
import { heartPageSchema, publishBodySchema, usernameSchema } from "./schemas";
import { clientAddress, hashIp, readVoter, VOTER_COOKIE_NAME, voterCookie } from "./voter";

const ADMIN_COOKIE_NAME = "admin_session";

const SessionSchema = v.object({ authenticated: v.boolean() });
const EditorSessionSchema = v.object({ scope: v.literal("editor") });
const PublishedSchema = v.object({ id: v.string() });
const VoterSchema = v.object({ username: v.nullable(v.string()) });
const UsernameSchema = v.object({ available: v.boolean() });
const LikeSchema = v.object({ likeCount: v.number(), liked: v.boolean() });
const MessageSchema = v.object({ message: v.string() });
const PublishLimitSchema = v.object({ limit: v.picklist(["hour", "day"]), max: v.number() });

const api = new Elysia({ prefix: "/api" })
	.use(jwt({ name: "adminJwt", secret: ENV.AUTH_SECRET, exp: "7d" }))
	.use(jwt({ name: "voterJwt", secret: ENV.AUTH_SECRET, exp: "365d" }))
	.group("/auth", (app) =>
		app
			.get("/session", { response: SessionSchema }, async ({ adminJwt, cookie }) => {
				if (typeof cookie[ADMIN_COOKIE_NAME]?.value !== "string") {
					return { authenticated: false };
				}

				const session = await adminJwt.verify(cookie[ADMIN_COOKIE_NAME].value);
				return { authenticated: v.is(EditorSessionSchema, session) };
			})
			.post(
				"/login",
				{
					body: v.object({ password: v.pipe(v.string(), v.minLength(1)) }),
					response: { 200: SessionSchema, 401: MessageSchema },
				},
				async ({ adminJwt, body, cookie, status }) => {
					if (body.password !== ENV.ADMIN_PASSWORD) {
						return status(401, { message: "Invalid password" });
					}

					const sessionCookie = cookie[ADMIN_COOKIE_NAME];
					if (!sessionCookie) {
						return status(401, { message: "Unable to start session" });
					}

					sessionCookie.set({
						value: await adminJwt.sign({ scope: "editor" }),
						httpOnly: true,
						maxAge: 60 * 60 * 24 * 7,
						path: "/api",
						sameSite: ENV.PROD ? "none" : "lax",
						secure: ENV.PROD,
					});

					return { authenticated: true };
				},
			),
	)
	.group("/public", (app) =>
		app
			.derive(async ({ cookie, request, server, voterJwt }) => {
				const known = await readVoter(cookie[VOTER_COOKIE_NAME]?.value, async (token) =>
					voterJwt.verify(token),
				);
				const ipHash = hashIp(clientAddress(request, server));
				if (known) {
					return { ipHash, username: known.username, voterId: known.id };
				}

				const voterId = crypto.randomUUID();
				cookie[VOTER_COOKIE_NAME]?.set(
					voterCookie(await voterJwt.sign({ scope: "voter", sub: voterId })),
				);
				return { ipHash, voterId };
			})
			.get("/voter", { response: VoterSchema }, ({ username }) => ({ username: username ?? null }))
			.get(
				"/usernames",
				{ query: v.object({ name: usernameSchema }), response: UsernameSchema },
				async ({ query, username: remembered, voterId }) => ({
					available:
						query.name.toLowerCase() === remembered?.toLowerCase() ||
						!(await usernameTaken(query.name, voterId)),
				}),
			)
			.get(
				"/hearts",
				{
					query: v.object({
						sort: v.optional(v.picklist(["new", "popular"]), "popular"),
						limit: v.optional(
							v.pipe(
								v.union([v.string(), v.number()]),
								v.transform((value) => (typeof value === "number" ? value : Number(value))),
								v.integer(),
								v.minValue(1),
								v.maxValue(HEART_PAGE_MAX),
							),
							HEART_PAGE_SIZE,
						),
						cursor: v.optional(v.string()),
					}),
					response: { 200: heartPageSchema, 400: MessageSchema },
				},
				async ({ query, status, voterId }) => {
					const cursor =
						query.cursor === undefined ? undefined : parseHeartCursor(query.cursor, query.sort);
					if (query.cursor !== undefined && !cursor) {
						return status(400, { message: "Invalid cursor" });
					}

					return listHearts(query.sort, query.limit, voterId, cursor);
				},
			)
			.post(
				"/hearts",
				{
					body: publishBodySchema,
					response: {
						200: PublishedSchema,
						201: PublishedSchema,
						400: MessageSchema,
						409: MessageSchema,
						429: PublishLimitSchema,
					},
				},
				async ({ body, cookie, ipHash, status, username: remembered, voterId, voterJwt }) => {
					const username = body.username ?? remembered;
					if (!username) {
						return status(400, { message: "Username required" });
					}
					if (
						username.toLowerCase() !== remembered?.toLowerCase() &&
						(await usernameTaken(username, voterId))
					) {
						return status(409, { message: "Username taken" });
					}
					if (username !== remembered) {
						cookie[VOTER_COOKIE_NAME]?.set(
							voterCookie(await voterJwt.sign({ scope: "voter", sub: voterId, username })),
						);
					}

					const published = await publishHeart(body.heart, username, voterId, ipHash);
					if ("limit" in published) {
						return status(429, published);
					}
					if (!published.created) {
						return published;
					}

					return status(201, { id: published.id });
				},
			)
			.post(
				"/hearts/:id/like",
				{
					params: v.object({ id: v.pipe(v.string(), v.minLength(1), v.maxLength(64)) }),
					response: { 200: LikeSchema, 404: MessageSchema, 429: MessageSchema },
				},
				async ({ ipHash, params, status, voterId }) => {
					const liked = await likeHeart(params.id, voterId, ipHash);
					if (liked.kind === "missing") {
						return status(404, { message: "Not found" });
					}
					if (liked.kind === "limited") {
						return status(429, { message: "Too many requests" });
					}
					return liked;
				},
			),
	)
	.group("/admin", (app) =>
		app.guard(
			{
				beforeHandle: async ({ adminJwt, cookie, status }) => {
					if (typeof cookie[ADMIN_COOKIE_NAME]?.value !== "string") {
						return status(401, { message: "Unauthorized" });
					}

					const session = await adminJwt.verify(cookie[ADMIN_COOKIE_NAME].value);

					if (!v.is(EditorSessionSchema, session)) {
						return status(401, { message: "Unauthorized" });
					}
				},
			},
			(guardedApp) =>
				guardedApp.delete(
					"/hearts/:id",
					{
						params: v.object({ id: v.pipe(v.string(), v.minLength(1), v.maxLength(64)) }),
						response: { 200: v.object({ id: v.string() }), 404: MessageSchema },
					},
					async ({ params, status }) => {
						const deleted = await deleteHeart(params.id);
						if (!deleted) {
							return status(404, { message: "Not found" });
						}

						return { id: params.id };
					},
				),
		),
	);

type Api = typeof api;

export { ensureSchema } from "./db";
export { PUBLISH_BODY_LIMIT } from "./publish";
export { api };
export type { Api };
