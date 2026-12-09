import type { VoidComponent } from "solid-js";
import { createMemo, For } from "solid-js";

import { selection } from "@/lib/stores";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { getPointsFromSelection, nudgeSelectedPoints } from "./utils";

const NUDGE_ONE = [
	{ key: "ArrowLeft", icon: "arrow-narrow-left", direction: "x", step: -1 },
	{ key: "ArrowRight", icon: "arrow-narrow-right", direction: "x", step: 1 },
	{ key: "ArrowUp", icon: "arrow-narrow-up", direction: "y", step: -1 },
	{ key: "ArrowDown", icon: "arrow-narrow-down", direction: "y", step: 1 },
] as const;

const NudgeOne: VoidComponent = () => {
	const hasSelection = createMemo(() => getPointsFromSelection(selection.pointIds).length > 0);

	return (
		<div class="flex w-full items-center gap-px py-px *:flex-0">
			<p class={["w-full flex-1! px-1 font-features-['case']", !hasSelection() && "opacity-30"]}>
				Skub +1
			</p>

			<For each={NUDGE_ONE}>
				{(item) => (
					<MenuItem
						type="item"
						icon={item.icon}
						disabled={!hasSelection()}
						kbd={{
							pressed(event) {
								return (
									!event.shiftKey &&
									!event.altKey &&
									!event.ctrlKey &&
									!event.metaKey &&
									event.key === item.key
								);
							},
						}}
						onClick={() => {
							nudgeSelectedPoints({ direction: item.direction, step: item.step });
							save();
						}}
					/>
				)}
			</For>
		</div>
	);
};

export { NudgeOne };
