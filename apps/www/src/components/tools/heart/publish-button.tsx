// oxlint-disable promise/avoid-new

import { usernameSchema } from "@julehjerte/api/schemas";
import type { VoidComponent } from "solid-js";
import { createEffect, createSignal, Show } from "solid-js";
import * as v from "valibot";

import { OutlineIcon } from "@/components/icon";
import { useModal } from "@/components/modal";
import { api } from "@/lib/api";
import type { HeartInfo } from "@/lib/types";

import { MenuItem } from "../menu-item";

const iconLookup = {
	published: "check",
	idle: "world",
	errored: "alert-circle",
	pending: "loader-2",
} as const;

const labelLookup = {
	published: "Hjerte udgivet!",
	idle: "Udgiv",
	errored: "Der opstod en fejl",
	pending: "Vent...",
} as const;

const PublishHeart: VoidComponent<HeartInfo> = (props) => {
	const [publishStatus, setPublishStatus] = createSignal<
		"published" | "idle" | "errored" | "pending"
	>("idle");
	const [username, setUsername] = createSignal("");
	const [input, setInput] = createSignal<HTMLInputElement>();
	const [dirty, setDirty] = createSignal(false);
	const [usernameError, setUsernameError] = createSignal<string>();

	createEffect(username, (name) => {
		const result = v.safeParse(usernameSchema, name);
		setUsernameError(result.success ? undefined : "Skriv et navn på 1-12 tegn");
	});

	const handlePublish = async (): Promise<void> => {
		const { data: voter } = await api.public.voter.get();
		if (voter?.username) {
			setDirty(true);
			setUsername(voter.username);
		}

		useModal({
			title: "Del hjerte med verden?",
			description: "Du kan ikke ændre i hjertet, når det er publiceret.",
			initialFocusRef: () => input(),
			body: () => (
				<label class="mbe-2 grid grid-cols-[auto_1fr] gap-1">
					<span class="text-small opacity-70">Navn</span>
					<Show when={usernameError() && dirty()}>
						<span class="text-end text-small text-red">{usernameError()}</span>
					</Show>

					<input
						ref={setInput}
						type="text"
						placeholder="Hvad hedder du?"
						class="col-span-full rounded-md border border-white/10 bg-white/5 px-2 py-1 text-white focus:outline-none"
						value={username()}
						onInput={(event) => {
							setDirty(true);
							setUsername(event.currentTarget.value);
						}}
					/>
				</label>
			),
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
				class:
					"interactive-button relative flex items-center disabled:opacity-30 disabled:no-interaction gap-1 px-2 py-1 text-blue-cta",
				disabled: publishStatus() !== "idle" || usernameError(),
				children: (
					<>
						<div class={[publishStatus() === "pending" && "animate-spin"]}>
							<OutlineIcon name={iconLookup[publishStatus()]} size={16} />
						</div>

						<span class="px-0.5">{labelLookup[publishStatus()]}</span>
					</>
				),
			}),
			async onConfirm() {
				setUsernameError(undefined);

				const name = username();

				setPublishStatus("pending");

				const check = await api.public.usernames.get({ query: { name } });
				if (check.error || !check.data.available) {
					setUsernameError("Navnet er allerede i brug");
					setPublishStatus("idle");
					return false;
				}

				const [result] = await Promise.all([
					api.public.hearts.post({ ...props.heart, username: name }),
					new Promise((resolve) => {
						setTimeout(resolve, 1000);
					}),
				]);
				if (result.error) {
					if (result.error.status === 409) {
						setUsernameError("Navnet er allerede i brug");
						setPublishStatus("idle");
						return false;
					}

					if (result.error.status === 429) {
						const { limit, max } = result.error.value;
						setUsernameError(
							limit === "hour"
								? `Du kan udgive ${max} hjerter i timen. Prøv igen senere.`
								: `Du kan udgive ${max} hjerter i døgnet. Prøv igen i morgen.`,
						);
						setPublishStatus("idle");
						return false;
					}

					console.error(result.error);
					setPublishStatus("errored");
				} else {
					setPublishStatus("published");

					document.dispatchEvent(new Event("heart:publish"));
				}

				await new Promise((resolve) => {
					setTimeout(() => {
						setPublishStatus("idle");

						resolve(null);
					}, 2000);
				});
			},
		}).catch(console.error);
	};

	return (
		<div class="w-full text-blue-cta">
			<MenuItem
				type="item"
				title="Udgiv hjerte"
				icon="world"
				onClick={() => {
					handlePublish().catch(console.error);
				}}
			/>
		</div>
	);
};

export { PublishHeart };
