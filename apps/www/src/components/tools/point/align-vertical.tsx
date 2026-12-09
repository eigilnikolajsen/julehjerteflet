import type { VoidComponent } from "solid-js";
import { createMemo, For } from "solid-js";

import { selection } from "@/lib/stores";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { alignSelectedPoints, getPointsFromSelection } from "./utils";

const ALIGN_VERTICAL = [
	{ icon: "layout-align-left", direction: "x", align: "start" },
	{ icon: "layout-align-center", direction: "x", align: "center" },
	{ icon: "layout-align-right", direction: "x", align: "end" },
] as const;

const AlignVertical: VoidComponent = () => {
	const plural = createMemo(() => getPointsFromSelection(selection.pointIds).length > 1);

	return (
		<div class="flex w-full items-center gap-px py-px *:flex-0">
			<p class={["w-full flex-1!", !plural() && "opacity-30"]}>Juster lodret</p>

			<For each={ALIGN_VERTICAL}>
				{(item) => (
					<MenuItem
						type="item"
						icon={item.icon}
						disabled={!plural()}
						onClick={() => {
							alignSelectedPoints({ direction: item.direction, align: item.align });
							save();
						}}
					/>
				)}
			</For>
		</div>
	);
};

export { AlignVertical };
