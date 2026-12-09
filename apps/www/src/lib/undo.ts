import { heartSchema } from "@julehjerte/api/schemas";
import { makePersisted } from "@solid-primitives/storage";
import { createStore, flush } from "solid-js";
import * as v from "valibot";

import { getHeart } from "../components/tools/heart/utils";
import { selection, setHearts } from "./stores";
import type { HeartInfo } from "./types";

const [history, setHistory] = makePersisted(
	createStore({ heartId: "", queue: [] as string[], index: 0 }),
	{ name: "julehjerter_history" },
);

const capture = (): string | undefined => {
	const heart = getHeart();
	return heart ? JSON.stringify(heart) : undefined;
};

const resetHistory = (heartId: string): void => {
	setHistory((draft) => {
		if (draft.heartId === heartId) {
			return;
		}
		draft.heartId = heartId;
		draft.queue = [];
		draft.index = 0;
	});
};

const save = (): void => {
	const pendingId = getHeart()?.id;
	const pending = capture();
	flush();
	const heart = getHeart();
	const next = capture();
	if (!heart || !next) {
		return;
	}

	setHistory((draft) => {
		if (draft.heartId !== heart.id) {
			draft.heartId = heart.id;
			draft.queue = [];
			draft.index = 0;
		}

		if (draft.queue.length === 0 && pending && pendingId === heart.id && pending !== next) {
			draft.queue.unshift(pending);
		}

		if (draft.queue[draft.index] === next) {
			return;
		}

		draft.queue.splice(0, draft.index);
		draft.queue.unshift(next);
		draft.queue.splice(100);
		draft.index = 0;
	});
};

const step = ({ heartIndex }: HeartInfo, delta: number): void => {
	if (history.heartId !== selection.heartId) {
		return;
	}

	const snapshot = history.queue[history.index + delta];
	if (!snapshot) {
		return;
	}

	setHistory((draft) => {
		draft.index += delta;
	});

	const { output, success } = v.safeParse(heartSchema, JSON.parse(snapshot));
	if (!success) {
		return;
	}

	setHearts((hearts) => {
		hearts[heartIndex] = output;
	});
};

const undo = (heartInfo: HeartInfo): void => {
	step(heartInfo, 1);
};

const redo = (heartInfo: HeartInfo): void => {
	step(heartInfo, -1);
};

export { redo, resetHistory, save, undo };
