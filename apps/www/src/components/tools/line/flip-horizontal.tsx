import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { setHeart } from "@/lib/hooks";
import { flipDirection } from "@/lib/path-tools";
import { setSelection } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { getLineIdsFromSelectedPoints, getPointIdsFromLine } from "./utils";

const flipSelectedLinesHorizontal = (heartInfo: HeartInfo): void => {
	const newIds: string[] = [];

	setHeart(heartInfo, (heart) => {
		for (const line of heart.lines) {
			if (!getLineIdsFromSelectedPoints().includes(line.id)) {
				continue;
			}

			const flipped = flipDirection(line, { vertical: false });
			line.start = flipped.start;
			line.commands = flipped.commands;

			newIds.push(...getPointIdsFromLine(line));
		}
	});

	setSelection((draft) => {
		draft.pointIds = newIds;
	});
};

const FlipHorizontal: VoidComponent<HeartInfo> = (props) => {
	const numberOfSelectedLines = createMemo(() => getLineIdsFromSelectedPoints().length);
	const linesAreSelected = createMemo(() => numberOfSelectedLines() > 0);
	const plural = createMemo(() => numberOfSelectedLines() > 1);

	return (
		<MenuItem
			type="item"
			title={plural() ? "Spejl streger vandret" : "Spejl streg vandret"}
			icon="flip-horizontal"
			kbd={{
				label: "H",
				pressed(event) {
					return (
						!event.shiftKey &&
						!event.altKey &&
						!event.ctrlKey &&
						!event.metaKey &&
						event.key.toUpperCase() === "H"
					);
				},
			}}
			disabled={!linesAreSelected()}
			onClick={() => {
				flipSelectedLinesHorizontal(props);
				save();
			}}
		/>
	);
};

export { FlipHorizontal };
