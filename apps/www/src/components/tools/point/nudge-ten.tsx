import type { VoidComponent } from "solid-js";
import { createMemo, For } from "solid-js";

import { selection } from "@/lib/stores";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { getPointsFromSelection, nudgeSelectedPoints } from "./utils";

const NUDGE_TEN = [
	{ key: "ArrowLeft", icon: "arrow-narrow-left", direction: "x", step: -10 },
	{ key: "ArrowRight", icon: "arrow-narrow-right", direction: "x", step: 10 },
	{ key: "ArrowUp", icon: "arrow-narrow-up", direction: "y", step: -10 },
	{ key: "ArrowDown", icon: "arrow-narrow-down", direction: "y", step: 10 },
] as const;

const NudgeTen: VoidComponent = () => {
	const hasSelection = createMemo(() => getPointsFromSelection(selection.pointIds).length > 0);

	return (
		<div class="flex w-full items-center gap-px py-px *:flex-0">
			<p class={["w-full flex-1! px-1 font-features-['case']", !hasSelection() && "opacity-30"]}>
				Skub +10
			</p>

			<For each={NUDGE_TEN}>
				{(item) => (
					<MenuItem
						type="item"
						icon={item.icon}
						disabled={!hasSelection()}
						kbd={{
							pressed(event) {
								return (
									event.shiftKey &&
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

export { NudgeTen };
