import type { VoidComponent } from "solid-js";

import { setHeart } from "@/lib/hooks";
import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

const updateRightColor = (heartInfo: HeartInfo, { color }: { color: string }): void => {
	setHeart(heartInfo, (heart) => {
		heart.colorRight = color;
	});
};

const ColorRight: VoidComponent<HeartInfo> = (props) => (
	<label class="flex w-full items-center gap-1 rounded-md p-1 transition-colors duration-100 ease-out-quart focus-within:bg-current/10 focus-within:ring focus-within:ring-current/50 hover:bg-current/10 hover:duration-50 focus:outline-none active:bg-current/20 disabled:no-interaction disabled:opacity-30">
		<div
			class="size-[1em] rounded-full border border-white"
			style={{ "background-color": props.heart.colorRight }}
		/>

		<span class="px-0.5">Højre farve</span>

		<input
			type="color"
			class="sr-only"
			name="venstre-farve"
			value={props.heart.colorRight}
			onInput={(event) => {
				updateRightColor(props, { color: event.currentTarget.value });
				save();
			}}
		/>
	</label>
);

export { ColorRight };
