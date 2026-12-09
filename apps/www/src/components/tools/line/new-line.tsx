import type { VoidComponent } from "solid-js";

import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { addLine } from "./utils";

const NewLine: VoidComponent<HeartInfo> = (props) => (
	<MenuItem
		type="item"
		title={props.heart.asymmetrical ? "Ny streg ventre" : "Ny streg"}
		icon="plus"
		kbd={{
			label: "S",
			pressed(event) {
				return (
					!event.shiftKey &&
					!event.altKey &&
					!event.ctrlKey &&
					!event.metaKey &&
					event.key.toUpperCase() === "S"
				);
			},
		}}
		onClick={() => {
			addLine(props);
			save();
		}}
	/>
);

export { NewLine };
