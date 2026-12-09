import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { setHeart } from "@/lib/hooks";
import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { getLineFromId, getLineIdsFromSelectedPoints } from "./utils";

const deleteSelectedLines = (heartInfo: HeartInfo): void => {
	setHeart(heartInfo, (heart) => {
		for (const id of getLineIdsFromSelectedPoints()) {
			const { lineIndex } = getLineFromId(heartInfo, id);
			if (lineIndex !== -1) {
				heart.lines.splice(lineIndex, 1);
			}
		}
	});
};

const DeleteLines: VoidComponent<HeartInfo> = (props) => {
	const numberOfSelectedLines = createMemo(() => getLineIdsFromSelectedPoints().length);
	const linesAreSelected = createMemo(() => numberOfSelectedLines() > 0);
	const plural = createMemo(() => numberOfSelectedLines() > 1);

	return (
		<div class="w-full text-red">
			<MenuItem
				type="item"
				title={plural() ? "Slet streger" : "Slet streg"}
				icon="trash"
				kbd={{
					label: "⇧⌫",
					pressed(event) {
						return (
							event.shiftKey &&
							!event.altKey &&
							!event.ctrlKey &&
							!event.metaKey &&
							event.key === "Backspace"
						);
					},
				}}
				disabled={!linesAreSelected()}
				onClick={() => {
					deleteSelectedLines(props);
					save();
				}}
			/>
		</div>
	);
};

export { DeleteLines };
