import { DocumentEventListener } from "@solid-primitives/event-listener";
import type { VoidComponent } from "solid-js";
import { Show } from "solid-js";

import { OutlineIcon } from "../icon";
import { modalStore } from "../modal";

interface MenuItemProps {
	type: "item";
	icon?: Parameters<typeof OutlineIcon>[0]["name"];
	title?: string;
	disabled?: boolean;
	onClick: () => void;
	checked?: boolean;
	kbd?: { label?: string; pressed: (event: KeyboardEvent) => boolean };
}

const MenuItem: VoidComponent<MenuItemProps> = (props) => (
	<button
		type="button"
		class="flex w-full items-center justify-between gap-1 rounded-md p-1 transition-colors duration-100 ease-out-quart hover:bg-current/10 hover:duration-50 focus:outline-none focus-visible:bg-current/10 focus-visible:ring focus-visible:ring-current/50 active:bg-current/20 disabled:no-interaction disabled:opacity-30"
		disabled={props.disabled}
		onClick={() => {
			if (!props.disabled) {
				props.onClick();
			}
		}}
		aria-label={props.title ?? props.icon ?? props.type}
	>
		<span class="flex items-center gap-1">
			<Show when={props.icon}>
				{(name) => <OutlineIcon title={props.title} name={name()} size="1em" />}
			</Show>

			<Show when={props.title}>{(title) => <span class="px-0.5">{title()}</span>}</Show>
		</span>

		<Show when={props.checked !== undefined}>
			<svg viewBox="0 0 32 16" fill="none" class="h-4">
				<rect
					x="2"
					y="2"
					width="28"
					height="12"
					rx="6"
					ry="6"
					class={[
						"transition-colors duration-200 ease-out-quart",
						props.checked ? "fill-green-cta" : "fill-transparent",
					]}
					stroke-width="1"
					stroke="currentColor"
				/>

				<circle
					cx="8"
					cy="8"
					r="6"
					fill="currentColor"
					class={[
						"transition-transform duration-200 ease-out-quart",
						props.checked && "transform-[translateX(1rem)]",
					]}
				/>
			</svg>
		</Show>

		<Show when={props.kbd?.label}>
			{(label) => (
				<span class="block rounded-sm border border-be-2 px-1 py-0 text-small opacity-50 not-pointer-fine:hidden">
					{label()}
				</span>
			)}
		</Show>

		<Show when={props.kbd}>
			{(kbd) => (
				<DocumentEventListener
					onKeydown={(event) => {
						if (!props.disabled && kbd().pressed(event) && !modalStore.open) {
							props.onClick();
						}
					}}
				/>
			)}
		</Show>
	</button>
);

export { MenuItem };
