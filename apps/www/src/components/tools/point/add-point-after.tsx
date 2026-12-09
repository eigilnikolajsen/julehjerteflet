import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { SIZE } from "@/lib/const";
import { selection } from "@/lib/stores";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { addCommandsToSelection, getPointsFromSelection } from "./utils";

const addPointAfter = (): void => {
	addCommandsToSelection();
};

const AddPointAfter: VoidComponent = () => {
	const afterLength = createMemo(
		() =>
			getPointsFromSelection(selection.pointIds).filter(
				(p) => (p.point?.type === "to" && p.point.y !== SIZE) || p.point?.type === "start",
			).length,
	);

	return (
		<MenuItem
			type="item"
			title={afterLength() > 1 ? "Nye punkter efter" : "Nyt punkt efter"}
			icon="plus"
			disabled={afterLength() === 0}
			kbd={{
				label: "E",
				pressed(event) {
					return (
						!event.shiftKey &&
						!event.altKey &&
						!event.ctrlKey &&
						!event.metaKey &&
						event.key.toUpperCase() === "E"
					);
				},
			}}
			onClick={() => {
				addPointAfter();
				save();
			}}
		/>
	);
};

export { AddPointAfter };
