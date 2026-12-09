import type { VoidComponent } from "solid-js";

import { setSelection } from "@/lib/stores";

import { MenuItem } from "../menu-item";

const resetSelection = (): void => {
	setSelection((draft) => {
		draft.pointIds = [];
	});
};

const ResetSelection: VoidComponent = () => (
	<MenuItem
		type="item"
		title="Nulstil valgte punkter"
		kbd={{
			label: "Esc",
			pressed(event) {
				return (
					!event.shiftKey &&
					!event.altKey &&
					!event.ctrlKey &&
					!event.metaKey &&
					event.key === "Escape"
				);
			},
		}}
		onClick={resetSelection}
	/>
);

export { ResetSelection };
