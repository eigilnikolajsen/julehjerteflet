import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { createPoint } from "@/lib/factories";
import { selection, setHearts, setSelection } from "@/lib/stores";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { getPointsFromSelection } from "./utils";

const toggleSelectionCommandTypes = (): void => {
	const createPointIds: string[] = [];

	setHearts((draft) => {
		for (const { lineIndex, heartIndex, commandIndex, point } of getPointsFromSelection(
			selection.pointIds,
		).toReversed()) {
			const line = draft[heartIndex]?.lines[lineIndex];
			const command = line?.commands[commandIndex];
			if (!line || !point || point.type === "start" || !command) {
				continue;
			}

			if (command.type === "L") {
				const prevCommand = line.commands[commandIndex - 1];
				const prevPoint = prevCommand ? prevCommand.to : line.start;
				const y = Math.round((prevPoint.y + command.to.y) * 0.5);
				const cp1 = createPoint({ type: "cp1", x: prevPoint.x, y });
				const cp2 = createPoint({ type: "cp2", x: command.to.x, y });

				line.commands[commandIndex] = { type: "C", to: command.to, cp1, cp2 };

				createPointIds.push(cp1.id, cp2.id);
			} else {
				line.commands[commandIndex] = { type: "L", to: command.to };
			}
		}
	});

	setSelection((draft) => {
		draft.pointIds.push(...createPointIds);
	});
};

const ToggleCurve: VoidComponent = () => {
	const beforeLength = createMemo(
		() => getPointsFromSelection(selection.pointIds).filter((p) => p.point?.type === "to").length,
	);

	return (
		<MenuItem
			type="item"
			title={beforeLength() > 1 ? "Kurver til/fra" : "Kurve til/fra"}
			icon="vector-bezier-2"
			disabled={beforeLength() === 0}
			kbd={{
				label: "K",
				pressed(event) {
					return (
						!event.shiftKey &&
						!event.altKey &&
						!event.ctrlKey &&
						!event.metaKey &&
						event.key.toUpperCase() === "K"
					);
				},
			}}
			onClick={() => {
				toggleSelectionCommandTypes();
				save();
			}}
		/>
	);
};

export { ToggleCurve };
