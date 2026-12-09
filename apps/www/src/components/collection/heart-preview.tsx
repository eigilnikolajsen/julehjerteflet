import type { HeartPage } from "@julehjerte/api/schemas";
import type { VoidComponent } from "solid-js";
import { createMemo, createSignal, Show } from "solid-js";

import { api } from "@/lib/api";
import { admin } from "@/lib/stores";
import type { Status } from "@/lib/types";

import { OutlineIcon } from "../icon";
import { Preview } from "../preview";
import { addHeart } from "../tools/heart/utils";

interface Props {
	item: HeartPage["hearts"][number];
	onDelete: (id: string) => void;
}

const HeartPreview: VoidComponent<Props> = (props) => {
	const [showInfo, setShowInfo] = createSignal(false);
	const [liked, setLiked] = createSignal(props.item.liked);
	const [likeCount, setLikeCount] = createSignal(props.item.likeCount);
	const [likeStatus, setLikeStatus] = createSignal<Status>("idle");

	const creationDate = createMemo(() =>
		new Date(props.item.createdAt).toLocaleDateString("da-DK", { dateStyle: "short" }),
	);

	const handleLike = (): void => {
		setLikeStatus("pending");

		api.public
			.hearts({ id: props.item.id })
			.like.post()
			.then(({ data, error }) => {
				if (error) {
					setLikeStatus("errored");
					throw new Error("Like error");
				}
				setLikeStatus("published");
				setLiked(data.liked);
				setLikeCount(data.likeCount);
				return null;
			})
			.catch(console.error);
	};

	return (
		<div class="relative flex w-full flex-col items-center gap-1">
			<div
				class="relative flex aspect-[0.85] w-full items-center justify-center"
				onDblClick={handleLike}
			>
				<div class="absolute w-[117.65%]">
					<Preview heart={{ id: props.item.id, ...props.item.heart }} />
				</div>
			</div>

			<p class="mbs-2 flex max-w-full flex-col items-center gap-0.5 text-center wrap-break-word">
				<span class="">{props.item.username ?? "Anonym"}</span>
			</p>

			<div class="flex gap-px">
				<button
					type="button"
					class="community-button relative"
					onClick={() => {
						setShowInfo(!showInfo());
					}}
					onPointerLeave={() => {
						setShowInfo(false);
					}}
				>
					<OutlineIcon name="clock-hour-4" title="Udgivelsesdato" size={12} />

					<Show when={showInfo()}>
						<div class="absolute inset-s-1/2 inset-bs-0 mbs-1 -translate-x-1/2 -translate-y-full rounded-md border border-white/10 bg-dark-green p-1 backdrop-blur-md">
							<span>{creationDate()}</span>
						</div>
					</Show>
				</button>

				<button
					type="button"
					class="community-button"
					onClick={() => {
						addHeart(props.item.heart);
					}}
				>
					<OutlineIcon name="bookmark" title="Gem i samling" size={12} />
				</button>

				<button
					type="button"
					disabled={likeStatus() === "pending"}
					class={[
						liked() ? "community-button text-red" : "community-button",
						likeStatus() === "pending" && "opacity-50",
					]}
					onClick={handleLike}
				>
					<OutlineIcon
						name="heart"
						size={12}
						title="Synes om"
						fill={liked() ? "currentColor" : "none"}
					/>

					<span class="px-0.5 leading-0">{likeCount()}</span>
				</button>

				<Show when={admin.auth}>
					<button
						type="button"
						class="community-button"
						aria-label="Slet hjerte"
						onClick={() => {
							props.onDelete(props.item.id);
						}}
					>
						<OutlineIcon name="trash" size={12} />
					</button>
				</Show>
			</div>
		</div>
	);
};

export { HeartPreview };
