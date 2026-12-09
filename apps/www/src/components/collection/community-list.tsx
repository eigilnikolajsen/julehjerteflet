import type { VoidComponent } from "solid-js";
import { createMemo, createSignal, Errored, For, Loading, onSettled, refresh } from "solid-js";

import { api } from "@/lib/api";
import { community } from "@/lib/stores";

import { OutlineIcon } from "../icon";
import { useModal } from "../modal";
import { HeartPreview } from "./heart-preview";

const CommunityList: VoidComponent = () => {
	const [cursors, setCursors] = createSignal<(string | undefined)[]>([undefined]);

	const list = createMemo(async () => {
		const { data, error } = await api.public.hearts.get({
			query: { sort: community.sort, cursor: cursors().at(-1) },
		});
		if (error) {
			throw new Error("Noget gik galt");
		}

		return data;
	});

	const handleDelete = (id: string): void => {
		useModal({
			title: "Slet hjerte?",
			description: "Hjertet og dets likes fjernes.",
			cancelProps: () => ({
				class: "interactive-button flex items-center gap-1 px-2 py-1 text-white",
				children: (
					<>
						<OutlineIcon name="arrow-back" size={16} />
						<span class="px-0.5">Tilbage</span>
					</>
				),
			}),
			confirmProps: () => ({
				class: "interactive-button flex items-center gap-1 px-2 py-1 text-red",
				children: (
					<>
						<OutlineIcon name="trash" size={16} />
						<span class="px-0.5">Slet</span>
					</>
				),
			}),
			async onConfirm() {
				const { error } = await api.admin.hearts({ id }).delete();
				if (error) {
					return false;
				}

				await refresh(list);
			},
		}).catch(console.error);
	};

	const refreshCommunityList = (): void => {
		refresh(list).catch(console.error);
	};

	onSettled(() => {
		document.addEventListener("heart:publish", refreshCommunityList);

		return (): void => {
			document.removeEventListener("heart:publish", refreshCommunityList);
		};
	});

	return (
		<Loading
			fallback={
				<div class="absolute inset-0 flex items-center justify-center">
					<div class="animate-spin2">
						<OutlineIcon name="loader-2" class="animate-spin1" stroke-width="1" />
					</div>
				</div>
			}
			on={cursors().length}
		>
			<Errored
				fallback={(error, reset) => (
					<div class="absolute inset-0 flex flex-col items-center justify-center gap-4">
						<p class="flex items-center gap-1 text-p text-red">
							<OutlineIcon name="alert-circle" size={16} />

							{String(error())}
						</p>

						<button
							type="button"
							class="interactive-button flex items-center gap-1"
							onClick={reset}
						>
							<OutlineIcon name="refresh" size={12} />

							<span>Prøv igen</span>
						</button>
					</div>
				)}
			>
				<div class="hide-scrollbar max-h-[calc(100dvh-12.5rem)] flex-1 overflow-y-auto">
					<div class="mbe-4 grid w-full grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-6 overflow-hidden">
						<For each={list().hearts}>
							{(item) => <HeartPreview item={item} onDelete={handleDelete} />}
						</For>
					</div>
				</div>

				<div class="flex shrink-0 items-center justify-center gap-2 px-1 pt-1">
					<button
						type="button"
						class="community-button"
						disabled={cursors().length === 1}
						onClick={() => {
							setCursors((draft) => draft.slice(0, -1));
						}}
					>
						<OutlineIcon name="arrow-left" size={16} />
					</button>

					<p class="text-small text-white">{cursors().length}</p>

					<button
						type="button"
						class="community-button"
						disabled={list().nextCursor === null}
						onClick={() => {
							const { nextCursor } = list();
							if (!nextCursor) {
								return;
							}

							setCursors((draft) => [...draft, nextCursor]);
						}}
					>
						<OutlineIcon name="arrow-right" size={16} />
					</button>
				</div>
			</Errored>
		</Loading>
	);
};

export { CommunityList };
