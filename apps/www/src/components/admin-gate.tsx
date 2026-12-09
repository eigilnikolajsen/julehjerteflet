import type { VoidComponent } from "solid-js";
import { createSignal, onSettled, Show } from "solid-js";

import { api } from "@/lib/api";
import { setAdmin } from "@/lib/stores";

import { OutlineIcon } from "./icon";
import { useModal } from "./modal";

const readSession = async (): Promise<boolean> => {
	const { data } = await api.auth.session.get();
	return data?.authenticated === true;
};

const AdminGate: VoidComponent = () => {
	const [password, setPassword] = createSignal("");
	const [error, setError] = createSignal<string>();
	const [input, setInput] = createSignal<HTMLInputElement>();

	const prompt = async (): Promise<boolean> => {
		if (await readSession()) {
			setAdmin((draft) => {
				draft.auth = true;
			});
			return true;
		}

		return useModal({
			title: "Admin",
			description: "Indtast adgangskoden for at slette hjerter.",
			initialFocusRef: () => input(),
			body: () => (
				<label class="flex flex-col gap-1">
					<span class="text-small opacity-70">Adgangskode</span>

					<input
						ref={setInput}
						type="password"
						autocomplete="current-password"
						class="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-white focus:outline-none"
						value={password()}
						onInput={(event) => {
							setPassword(event.currentTarget.value);
						}}
					/>

					<Show when={error()}>
						<span class="text-small text-red">{error()}</span>
					</Show>
				</label>
			),
			cancelProps: () => ({
				class: "interactive-button flex items-center gap-1 px-2 py-1 text-white",
				children: (
					<>
						<OutlineIcon name="arrow-back" size={16} />

						<span class="px-0.5">Annuller</span>
					</>
				),
			}),
			confirmProps: () => ({
				class: "interactive-button flex items-center gap-1 px-2 py-1 text-blue-cta",
				disabled: password().length === 0,
				children: (
					<>
						<OutlineIcon name="login" size={16} />

						<span class="px-0.5">Log ind</span>
					</>
				),
			}),
			async onConfirm() {
				setError(undefined);
				const { data, error: loginError } = await api.auth.login.post({ password: password() });
				if (loginError || !data.authenticated) {
					setError("Forkert adgangskode");
					return false;
				}

				setAdmin((draft) => {
					draft.auth = true;
				});
				setPassword("");
			},
		});
	};

	onSettled(() => {
		if (new URLSearchParams(location.search).get("admin") !== "1") {
			return;
		}

		prompt().catch(console.error);
	});

	return null;
};

export { AdminGate };
