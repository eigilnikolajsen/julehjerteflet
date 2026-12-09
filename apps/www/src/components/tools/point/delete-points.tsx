import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { SIZE } from "@/lib/const";
import { selection, setHearts } from "@/lib/stores";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { getPointsFromSelection } from "./utils";

const deleteSelectedCommands = (): void => {
	setHearts((draft) => {
		for (const { lineIndex, heartIndex, commandIndex } of getPointsFromSelection(
			selection.pointIds,
		).toReversed()) {
			if (
				draft[heartIndex]?.lines[lineIndex] &&
				commandIndex !== -1 &&
				commandIndex !== draft[heartIndex].lines[lineIndex].commands.length - 1
			) {
				draft[heartIndex].lines[lineIndex].commands.splice(commandIndex, 1);
			}
		}
	});
};

const DeletePoints: VoidComponent = () => {
	const deleteableLength = createMemo(
		() =>
			getPointsFromSelection(selection.pointIds).filter(
				(p) => p.point?.type === "to" && p.point.y !== SIZE,
			).length,
	);

	return (
		<div class="w-full text-red">
			<MenuItem
				type="item"
				title={deleteableLength() > 1 ? "Slet punkter" : "Slet punkt"}
				icon="trash"
				kbd={{
					label: "⌫",
					pressed(event) {
						return (
							!event.shiftKey &&
							!event.altKey &&
							!event.ctrlKey &&
							!event.metaKey &&
							event.key === "Backspace"
						);
					},
				}}
				disabled={deleteableLength() === 0}
				onClick={() => {
					deleteSelectedCommands();
					save();
				}}
			/>
		</div>
	);
};

export { DeletePoints };
