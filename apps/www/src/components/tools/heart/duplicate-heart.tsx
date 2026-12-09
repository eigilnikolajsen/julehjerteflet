import type { VoidComponent } from "solid-js";

import { createHeart } from "@/lib/factories";
import { setHearts, setSelection } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";

import { MenuItem } from "../menu-item";

const duplicateHeart = ({ heart }: HeartInfo): void => {
	const newHeart = createHeart(heart);

	setHearts((draft) => {
		draft.push(newHeart);
	});

	setSelection((draft) => {
		draft.heartId = newHeart.id;
	});
};

const DuplicateHeart: VoidComponent<HeartInfo> = (props) => (
	<MenuItem
		type="item"
		title="Dupler hjerte"
		icon="duplicate"
		onClick={() => {
			duplicateHeart(props);
		}}
	/>
);

export { DuplicateHeart };
