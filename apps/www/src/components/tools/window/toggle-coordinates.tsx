import type { VoidComponent } from "solid-js";

import { clientStore, setClientStore } from "@/lib/stores";

import { MenuItem } from "../menu-item";

const toggleCoordinates = (): void => {
	setClientStore((draft) => {
		draft.showCoordinates = !draft.showCoordinates;
	});
};

const ToggleCoordinates: VoidComponent = () => (
	<MenuItem
		type="item"
		title="Vis/skjul koordinater"
		checked={clientStore.showCoordinates}
		onClick={toggleCoordinates}
	/>
);

export { ToggleCoordinates };
