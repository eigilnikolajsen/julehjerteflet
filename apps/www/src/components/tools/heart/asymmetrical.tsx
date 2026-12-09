import type { VoidComponent } from "solid-js";

import { OutlineIcon } from "@/components/icon";
import { useModal } from "@/components/modal";
import { createLine, createPoint } from "@/lib/factories";
import { setHeart } from "@/lib/hooks";
import { applyToLinePoints } from "@/lib/path-tools";
import type { HeartInfo } from "@/lib/types";
import { save } from "@/lib/undo";

import { MenuItem } from "../menu-item";

const askBeforeDelete = async (): Promise<boolean> =>
	useModal({
		title: "Slet højre halvdel?",
		description:
			"Når du laver hjertet symmetrisk igen, fjernes de ændringer du har lavet på højre halvdel.",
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

const toggleAsymmetrical = (heartInfo: HeartInfo): void => {
	if (heartInfo.heart.asymmetrical) {
		askBeforeDelete()
			.then((result) => {
				if (result) {
					setHeart(heartInfo, (heart) => {
						heart.asymmetrical = false;
						heart.lines = heart.lines.filter((l) => !l.right);
					});
				}

				return null;
			})
			.catch(console.error);
	} else {
		setHeart(heartInfo, (heart) => {
			heart.asymmetrical = true;
			heart.lines.push(
				...heart.lines.map((l) =>
					applyToLinePoints(createLine({ ...l, right: true }), (p) => createPoint(p)),
				),
			);
		});
	}
};

const Asymmetrical: VoidComponent<HeartInfo> = (props) => (
	<MenuItem
		type="item"
		title="Asymmetrisk hjerte"
		icon="circles-relation"
		checked={props.heart.asymmetrical}
		onClick={() => {
			toggleAsymmetrical(props);
			save();
		}}
	/>
);

export { Asymmetrical };
