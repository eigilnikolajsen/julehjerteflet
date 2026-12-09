import type { VoidComponent } from "solid-js";
import { Show } from "solid-js";

import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";
import { addLine } from "./utils";

const NewLineRight: VoidComponent<HeartInfo> = (props) => (
	<Show when={props.heart.asymmetrical}>
		<MenuItem
			type="item"
			title="Ny streg højre"
			icon="plus"
			kbd={{
				label: "⇧S",
				pressed(event) {
					return (
						event.shiftKey &&
						!event.altKey &&
						!event.ctrlKey &&
						!event.metaKey &&
						event.key.toUpperCase() === "S"
					);
				},
			}}
			onClick={() => {
				addLine(props, { right: true });
				save();
			}}
		/>
	</Show>
);

export { NewLineRight };
