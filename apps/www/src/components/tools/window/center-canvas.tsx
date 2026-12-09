import type { VoidComponent } from "solid-js";

import { MenuItem } from "../menu-item";
import { centerCanvas } from "./utils";

const CenterCanvas: VoidComponent = () => (
	<MenuItem
		type="item"
		title="Centrer"
		icon="focus-centered"
		kbd={{
			label: "C",
			pressed(event) {
				return (
					!event.shiftKey &&
					!event.altKey &&
					!event.ctrlKey &&
					!event.metaKey &&
					event.key.toUpperCase() === "C"
				);
			},
		}}
		onClick={() => {
			centerCanvas();
		}}
	/>
);

export { CenterCanvas };
