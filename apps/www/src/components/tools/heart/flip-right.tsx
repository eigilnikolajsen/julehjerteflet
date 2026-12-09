import type { VoidComponent } from "solid-js";

import { setHeart } from "@/lib/hooks";
import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";

const flipRight = (props: HeartInfo): void => {
	setHeart(props, (heart) => {
		heart.flipRight = !heart.flipRight;
	});
};

const FlipRight: VoidComponent<HeartInfo> = (props) => (
	<MenuItem
		type="item"
		title="Flet højre spejlvendt"
		checked={!props.heart.asymmetrical && props.heart.flipRight}
		disabled={props.heart.asymmetrical}
		onClick={() => {
			flipRight(props);
			save();
		}}
	/>
);

export { FlipRight };
