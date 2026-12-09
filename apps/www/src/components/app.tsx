import type { VoidComponent } from "solid-js";
import { createEffect, createMemo, Show } from "solid-js";

import { getHeartFromId } from "@/components/tools/heart/utils";
import { selection } from "@/lib/stores";
import { resetHistory } from "@/lib/undo";

import { AdminGate } from "./admin-gate";
import { Background } from "./background";
import { Collection } from "./collection";
import { InfiniteCanvas } from "./infinite-canvas";
import { Modal } from "./modal";
import { Preview } from "./preview";
import { SelectionBox } from "./selection-box";
import { Template } from "./template";
import { Tools } from "./tools/view";

const App: VoidComponent = () => {
	const heartInfo = createMemo(() => getHeartFromId(selection.heartId));

	createEffect(
		() => selection.heartId,
		(heartId) => {
			resetHistory(heartId);
		},
	);

	return (
		<main
			class="fixed inset-0 font-sans wrap-break-word antialiased select-none selection:bg-dark-green selection:text-white"
			spellcheck={false}
		>
			<article class="absolute inset-0">
				<Background />

				<Show when={heartInfo()}>
					{(info) => (
						<>
							<InfiniteCanvas>
								<div
									class="absolute flex size-0 flex-col items-center justify-center gap-32"
									data-ref="canvas-content"
								>
									<Template {...info()} />

									<div class="no-interaction w-345" data-ref="preview">
										<Preview {...info()} />
									</div>
								</div>
							</InfiniteCanvas>

							<Tools {...info()} />

							<SelectionBox {...info()} />
						</>
					)}
				</Show>

				<Collection />

				<Modal />

				<AdminGate />
			</article>
		</main>
	);
};

export { App };
