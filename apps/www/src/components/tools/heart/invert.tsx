import type { VoidComponent } from "solid-js";

import { setHeart } from "@/lib/hooks";
import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";

const invert = (heartInfo: HeartInfo): void => {
	setHeart(heartInfo, (heart) => {
		heart.invert = !heart.invert;
	});
};

const Invert: VoidComponent<HeartInfo> = (props) => (
	<MenuItem
		type="item"
		title="Flet farver omvendt"
		checked={props.heart.invert}
		onClick={() => {
			invert(props);
			save();
		}}
	/>
);

export { Invert };
