import type { VoidComponent } from "solid-js";

import { setClientStore } from "@/lib/stores";

interface Props {
	parentRef?: HTMLDivElement;
}

const Handle: VoidComponent<Props> = (props) => (
	<button
		tabindex="-1"
		class="pointer-events-none absolute inset-s-1/2 inset-bs-2.5 z-2 flex w-full -translate-x-1/2 cursor-grab justify-center pointer-fine:pointer-events-auto"
		aria-label="Håndtag"
		onMouseDown={() => {
			const parentElement = props.parentRef;
			if (!parentElement) {
				return;
			}

			const moveHandler = ({ movementY }: PointerEvent): void => {
				parentElement.scrollTop -= movementY;
			};

			const upHandler = (): void => {
				globalThis.removeEventListener("pointermove", moveHandler);
				globalThis.removeEventListener("pointerup", upHandler);

				setTimeout(() => {
					setClientStore((draft) => {
						draft.isDragging = false;
					});
				}, 50);
			};

			globalThis.addEventListener("pointermove", moveHandler);
			globalThis.addEventListener("pointerup", upHandler);
		}}
	>
		<span class="mbs-1.5 mbe-1.5 h-0.75 w-16 rounded-full bg-white/50" />
	</button>
);

export { Handle };
