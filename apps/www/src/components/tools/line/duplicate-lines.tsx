import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { SIZE } from "@/lib/const";
import { createLine, createPoint } from "@/lib/factories";
import { setHeart } from "@/lib/hooks";
import { applyToLinePoints } from "@/lib/path-tools";
import { setSelection } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import {
	getLineIdsFromSelectedPoints,
	getLinesFromSelectedPoints,
	getPointIdsFromLine,
	somePointInLine,
} from "./utils";

const duplicateSelectedLines = (heartInfo: HeartInfo): void => {
	const COPY_DISTANCE = 50;
	const MAX_X = SIZE - COPY_DISTANCE;

	const lines = getLinesFromSelectedPoints().map((line) => {
		const copyOnLeftSide = somePointInLine(line, (p) => p.x > MAX_X);
		const COPY_X = copyOnLeftSide ? -COPY_DISTANCE : COPY_DISTANCE;

		return applyToLinePoints(createLine(line), (point) =>
			createPoint({ ...point, x: point.x + COPY_X }),
		);
	});

	setHeart(heartInfo, (heart) => {
		heart.lines.push(...lines);
	});

	setSelection((draft) => {
		draft.pointIds = lines.flatMap((line) => getPointIdsFromLine(line));
	});
};

const DuplicateLines: VoidComponent<HeartInfo> = (props) => {
	const numberOfSelectedLines = createMemo(() => getLineIdsFromSelectedPoints().length);
	const linesAreSelected = createMemo(() => numberOfSelectedLines() > 0);
	const plural = createMemo(() => numberOfSelectedLines() > 1);

	return (
		<MenuItem
			type="item"
			title={plural() ? "Dubler streger" : "Dubler streg"}
			icon="duplicate"
			kbd={{
				label: "D",
				pressed(event) {
					return (
						!event.shiftKey &&
						!event.altKey &&
						!event.ctrlKey &&
						!event.metaKey &&
						event.key.toUpperCase() === "D"
					);
				},
			}}
			disabled={!linesAreSelected()}
			onClick={() => {
				duplicateSelectedLines(props);
				save();
			}}
		/>
	);
};

export { DuplicateLines };
