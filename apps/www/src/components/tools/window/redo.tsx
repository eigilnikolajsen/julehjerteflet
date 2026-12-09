import type { VoidComponent } from "solid-js";

import type { HeartInfo } from "@/lib/types";
import { redo } from "@/lib/undo";
import { isMac } from "@/lib/utils";

import { MenuItem } from "../menu-item";

const Redo: VoidComponent<HeartInfo> = (props) => (
	<MenuItem
		type="item"
		title="Annuller fortryd"
		icon="arrow-forward-up"
		kbd={{
			label: isMac() ? "⇧ ⌘ Z" : "⇧ Ctrl Z",
			pressed(event) {
				if (
					(isMac() &&
						event.shiftKey &&
						!event.ctrlKey &&
						event.metaKey &&
						event.key.toUpperCase() === "Z") ||
					(!isMac() &&
						event.shiftKey &&
						event.ctrlKey &&
						!event.metaKey &&
						event.key.toUpperCase() === "Z")
				) {
					event.preventDefault();
					return true;
				}
				return false;
			},
		}}
		onClick={() => {
			redo(props);
		}}
	/>
);

export { Redo };
