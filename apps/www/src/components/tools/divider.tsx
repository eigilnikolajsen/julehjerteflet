import type { VoidComponent } from "solid-js";
import { Show } from "solid-js";

interface Props {
	direction?: "horizontal" | "vertical";
}

const Divider: VoidComponent<Props> = (props) => (
	<Show
		when={props.direction === "vertical"}
		fallback={
			<div class="w-full p-1">
				<div class="h-px w-full bg-white/10" />
			</div>
		}
	>
		<div class="min-h-full p-1">
			<div class="h-full w-px bg-white/10" />
		</div>
	</Show>
);

export { Divider };
