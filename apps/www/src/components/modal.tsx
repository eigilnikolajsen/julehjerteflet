// oxlint-disable avoid-new

import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import type { ParentComponent } from "solid-js";
import { Show, createSignal, createStore } from "solid-js";

const [modalStore, setModalStore] = createStore({
	open: false,
	title: undefined as string | undefined,
	description: undefined as string | undefined,
	// oxlint-disable-next-line typescript/no-unnecessary-type-assertion
	body: (() => null) as () => JSX.Element,
	cancelProps: undefined as (() => JSX.ElementAttributes<HTMLButtonElement>) | undefined,
	confirmProps: undefined as (() => JSX.ElementAttributes<HTMLButtonElement>) | undefined,
	initialFocusRef: undefined as (() => HTMLElement | undefined) | undefined,
	onConfirm: undefined as (() => boolean | Promise<boolean | undefined> | undefined) | undefined,
	onClose: undefined as ((confirmed: boolean) => void) | undefined,
});

const useModal = async (modal: Partial<typeof modalStore> = {}): Promise<boolean> =>
	new Promise<boolean>((resolve) => {
		setModalStore((draft) => {
			draft.cancelProps = modal.cancelProps;
			draft.confirmProps = modal.confirmProps;
			draft.body = modal.body ?? ((): null => null);
			draft.description = modal.description;
			draft.initialFocusRef = modal.initialFocusRef;
			draft.onConfirm = modal.onConfirm;
			draft.open = true;
			draft.title = modal.title;
			draft.onClose = (confirmed): void => {
				resolve(confirmed);
			};
		});
	});

const Modal: ParentComponent = () => {
	const [cancelRef, setCancelRef] = createSignal<HTMLButtonElement>();
	const [confirmRef, setConfirmRef] = createSignal<HTMLButtonElement>();

	const handleClose = (confirmed: boolean): void => {
		setModalStore((draft) => {
			draft.open = false;
		});
		modalStore.onClose?.(confirmed);
	};

	const handleConfirm = async (): Promise<void> => {
		const result = await modalStore.onConfirm?.();
		if (result === false) {
			return;
		}
		handleClose(true);
	};

	return (
		<Show when={modalStore.open}>
			<Portal>
				<div class="fixed inset-0 flex items-center justify-center">
					<button
						type="button"
						aria-label="Close modal"
						class="absolute inset-0 bg-dark-green/50 backdrop-blur-xs"
						onClick={(event) => {
							if (event.currentTarget === event.target) {
								handleClose(false);
							}
						}}
					/>

					<div class="relative flex w-100 max-w-[calc(100%-2rem)] flex-col gap-4 rounded-xl border border-white/10 bg-linear-180 from-dark-green/50 to-darker-green/50 p-4 text-p text-white backdrop-blur-2xl">
						<div class="flex flex-col gap-1">
							<h2 class="text-h2">{modalStore.title}</h2>

							<Show when={modalStore.description}>
								<p class="opacity-70">{modalStore.description}</p>
							</Show>
						</div>

						{modalStore.body()}

						<div class="flex gap-4">
							<button
								type="button"
								class="sr-only"
								onFocus={() => {
									confirmRef()?.focus();
								}}
								aria-label="Confirm"
							/>

							<button
								type="button"
								{...modalStore.cancelProps?.()}
								ref={setCancelRef}
								onClick={() => {
									handleClose(false);
								}}
							/>

							<button
								type="button"
								{...modalStore.confirmProps?.()}
								ref={setConfirmRef}
								onClick={() => {
									handleConfirm().catch(console.error);
								}}
							/>

							<button
								type="button"
								class="sr-only"
								onFocus={() => {
									cancelRef()?.focus();
								}}
								aria-label="Cancel"
							/>
						</div>
					</div>
				</div>
			</Portal>
		</Show>
	);
};

export { Modal, modalStore, useModal };
