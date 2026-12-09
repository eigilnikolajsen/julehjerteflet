import type { Heart } from "@julehjerte/api/schemas";

import { DEFAULT_HEART, createHeart } from "@/lib/factories";
import { hearts, selection, setHearts, setSelection } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";

const getHeartFromId = (id: string): HeartInfo | null => {
	const heartIndex = hearts.findIndex((heart) => heart.id === id);
	const heart = hearts[heartIndex];
	if (!heart) {
		return null;
	}

	return { heart, heartIndex };
};

const getHeart = (): Heart | undefined => getHeartFromId(selection.heartId)?.heart;

const heartKey = (heart: Omit<Heart, "id"> | Heart): string => {
	if (!("id" in heart)) {
		return JSON.stringify(heart);
	}

	const { id: _id, ...data } = heart;
	return JSON.stringify(data);
};

const findHeart = (heart: Omit<Heart, "id"> | Heart): Heart | undefined => {
	const key = heartKey(heart);
	return hearts.find((item) => heartKey(item) === key);
};

const getHeartSvgBlob = (): Blob | undefined => {
	const svg = document.querySelector("[data-ref='preview'] svg");
	if (!(svg instanceof SVGSVGElement)) {
		return;
	}

	const svgString = new XMLSerializer().serializeToString(svg);
	return new Blob([svgString], { type: "image/svg+xml" });
};

const addHeart = (heart?: Omit<Heart, "id">): void => {
	const existing = heart ? findHeart(heart) : undefined;
	if (existing) {
		setSelection((draft) => {
			draft.heartId = existing.id;
		});

		return;
	}

	const newHeart = createHeart(heart ?? DEFAULT_HEART);

	setHearts((draft) => {
		draft.push(newHeart);
	});

	setSelection((draft) => {
		draft.heartId = newHeart.id;
	});
};

export { addHeart, getHeart, getHeartFromId, getHeartSvgBlob };
