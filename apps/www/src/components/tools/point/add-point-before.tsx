import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { selection } from "@/lib/stores";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { addCommandsToSelection, getPointsFromSelection } from "./utils";

const addPointBefore = (): void => {
	addCommandsToSelection({ before: true });
};

const AddPointBefore: VoidComponent = () => {
	const beforeLength = createMemo(
		() => getPointsFromSelection(selection.pointIds).filter((p) => p.point?.type === "to").length,
	);

	return (
		<MenuItem
			type="item"
			title={beforeLength() > 1 ? "Nye punkter før" : "Nyt punkt før"}
			icon="plus"
			disabled={beforeLength() === 0}
			kbd={{
				label: "F",
				pressed(event) {
					return (
						!event.shiftKey &&
						!event.altKey &&
						!event.ctrlKey &&
						!event.metaKey &&
						event.key.toUpperCase() === "F"
					);
				},
			}}
			onClick={() => {
				addPointBefore();
				save();
			}}
		/>
	);
};

export { AddPointBefore };
