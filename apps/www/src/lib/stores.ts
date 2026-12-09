// oxlint-disable typescript/no-unnecessary-type-assertion

import type { Heart } from "@julehjerte/api/schemas";
import { makePersisted } from "@solid-primitives/storage";
import { createStore } from "solid-js";

const [hearts, setHearts] = makePersisted(createStore<Heart[]>([]), {
	merge: true,
	name: "julehjerter_hearts",
});

const [selection, setSelection] = makePersisted(
	createStore({ box: { x: 0, y: 0, width: 0, height: 0 }, pointIds: [] as string[], heartId: "" }),
	{ merge: true, name: "julehjerter_selection" },
);

const [community, setCommunity] = createStore({
	open: false,
	sort: "popular" as "popular" | "new",
});

const [clientStore, setClientStore] = makePersisted(
	createStore({
		zoom: 1,
		uiZoom: 8,
		pan: { x: 0, y: 0 },
		spaceIsPressed: false,
		isDragging: false,
		showCoordinates: false,
		exportWidthMm: 80,
	}),
	{ merge: true, name: "julehjerter_client" },
);

const [admin, setAdmin] = createStore({ auth: false });

export {
	admin,
	clientStore,
	community,
	hearts,
	selection,
	setAdmin,
	setClientStore,
	setCommunity,
	setHearts,
	setSelection,
};
