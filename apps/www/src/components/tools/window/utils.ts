import { setClientStore } from "@/lib/stores";

const centerCanvas = (): void => {
	setClientStore((draft) => {
		draft.zoom = window.innerHeight * 0.00025;
		draft.pan.x = window.innerWidth * 0.5;
		draft.pan.y = window.innerHeight * 0.57;
	});
};

export { centerCanvas };
