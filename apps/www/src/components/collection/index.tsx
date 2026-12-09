import type { VoidComponent } from "solid-js";
import { createSignal, For, onSettled, Show } from "solid-js";

import { centerCanvas } from "@/components/tools/window/utils";
import {
	community,
	hearts,
	selection,
	setClientStore,
	setCommunity,
	setSelection,
} from "@/lib/stores";

import { OutlineIcon } from "../icon";
import { Preview } from "../preview";
import { CommunityList } from "./community-list";

const Collection: VoidComponent = () => {
	const [parentRef, setParentRef] = createSignal<HTMLDivElement>();

	onSettled(() => {
		parentRef()?.scrollTo({ top: 10_000, behavior: "instant" });
	});

	return (
		<div
			class="pointer-events-none fixed inset-0 hide-scrollbar flex flex-col items-center overflow-y-scroll text-p"
			ref={setParentRef}
		>
			<div class="pointer-events-auto relative inset-x-0 w-full max-w-200 p-2">
				<button
					tabindex="-1"
					class="pointer-events-none absolute inset-s-1/2 inset-be-2.5 z-2 flex w-full -translate-x-1/2 cursor-grab justify-center pointer-fine:pointer-events-auto"
					aria-label="Håndtag"
					onMouseDown={() => {
						const parentElement = parentRef();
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

				<div class="relative grid h-[calc(100dvh-1rem)] w-full grid-rows-[1fr_auto] rounded-xl border border-white/10 bg-linear-180 from-darker-green/30 to-dark-green/30 p-4 text-p text-white backdrop-blur-2xl">
					<div class="flex flex-col gap-2 text-small">
						<div class="flex gap-2">
							<p class="opacity-70">Fællesskab</p>

							<span class="opacity-70">∙</span>

							<label class="opacity-70">
								<span>Sorter efter: </span>

								<select
									name="sort"
									class="appearance-none focus:outline-none"
									value={community.sort}
									onChange={(event) => {
										setCommunity((draft) => {
											draft.sort = event.target.value === "new" ? event.target.value : "popular";
										});
									}}
								>
									<option value="popular" selected>
										Flest likes
									</option>
									<option value="new">Nyeste</option>
								</select>
							</label>
						</div>

						<div class="relative flex-1">
							<Show
								when={community.open}
								fallback={
									<div class="absolute inset-0 flex items-center justify-center">
										<button
											type="button"
											class="interactive-button flex items-center gap-1 text-p"
											onClick={() => {
												setCommunity((draft) => {
													draft.open = true;
												});
											}}
										>
											<OutlineIcon name="eye" size="1em" />
											<span>Vis hjerter fra fællesskabet</span>
										</button>
									</div>
								}
							>
								<CommunityList />
							</Show>
						</div>
					</div>

					<div class="flex min-w-0 flex-col">
						<div class="mbe-2 min-h-px min-w-full bg-white/10" />

						<p class="mbe-1 text-small opacity-70">Min samling</p>

						<div class="-ms-4 hide-scrollbar w-[calc(100%+2rem)] overflow-x-auto overflow-y-hidden py-1 ps-4">
							<div class="flex h-14 items-stretch gap-3">
								<For each={hearts}>
									{(heart) => (
										<button
											aria-label="hjerte"
											type="button"
											class="group relative flex aspect-[0.85] shrink-0 cursor-pointer justify-center focus:outline-none"
											onClick={() => {
												setSelection((draft) => {
													draft.heartId = heart.id;
													draft.pointIds = [];
												});

												centerCanvas();
											}}
										>
											<div class="absolute flex w-[117.66%] items-center justify-center">
												<Preview heart={heart} />

												<Show when={selection.heartId === heart.id}>
													<div class="absolute -z-1 w-full" data-heart-selection>
														<Preview
															heart={{
																id: "heart-preview-selection",
																asymmetrical: false,
																colorLeft: "#ffffff",
																colorRight: "#ffffff",
																flipRight: false,
																invert: false,
																lines: [],
															}}
														/>
													</div>
												</Show>
											</div>
										</button>
									)}
								</For>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="min-h-[calc(100dvh-7rem)]" />
		</div>
	);
};

export { Collection };
