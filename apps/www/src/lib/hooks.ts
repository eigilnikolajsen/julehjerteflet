import type { Heart } from "@julehjerte/api/schemas";
import { createMemo } from "solid-js";

import { clientStore, setHearts } from "./stores";
import type { HeartInfo } from "./types";

const uiScale = createMemo(() => (1 / clientStore.zoom) ** 0.5 * clientStore.uiZoom);

const setHeart = ({ heartIndex }: HeartInfo, action: (heart: Heart) => void): void => {
	setHearts((hearts) => {
		const heart = hearts[heartIndex];
		if (!heart) {
			return;
		}
		action(heart);
	});
};

export { setHeart, uiScale };
