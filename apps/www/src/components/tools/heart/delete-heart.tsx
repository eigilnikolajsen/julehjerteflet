// oxlint-disable promise/avoid-new

import type { VoidComponent } from "solid-js";
import { flush } from "solid-js";

import { OutlineIcon } from "@/components/icon";
import { useModal } from "@/components/modal";
import { hearts, setHearts, setSelection } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";

import { MenuItem } from "../menu-item";

const askBeforeDelete = async (): Promise<boolean> =>
	useModal({
		title: "Slet hjerte?",
		description: "Denne handling kan ikke gøres om.",
		cancelProps: () => ({
			class: "interactive-button flex items-center gap-1 text-white",
			children: (
				<>
					<OutlineIcon name="arrow-back" size={16} />
					<span class="px-0.5">Tilbage</span>
				</>
			),
		}),
		confirmProps: () => ({
			class: "interactive-button flex items-center gap-1 text-red",
			children: (
				<>
					<OutlineIcon name="trash" size={16} />
					<span class="px-0.5">Slet</span>
				</>
			),
		}),
	});

const removeHeart = ({ heartIndex }: HeartInfo): void => {
	setHearts((draft) => {
		draft.splice(heartIndex, 1);
	});

	flush();

	setSelection((draft) => {
		draft.heartId = hearts[heartIndex]?.id ?? hearts[heartIndex - 1]?.id ?? hearts[0]?.id ?? "";
	});
};

const DeleteHeart: VoidComponent<HeartInfo> = (props) => (
	<div class="w-full text-red">
		<MenuItem
			type="item"
			title="Slet hjerte"
			icon="trash"
			disabled={hearts.length <= 1}
			onClick={() => {
				askBeforeDelete()
					.then((result) => {
						if (result) {
							removeHeart(props);
						}
						return null;
					})
					.catch(console.error);
			}}
		/>
	</div>
);

export { DeleteHeart };
