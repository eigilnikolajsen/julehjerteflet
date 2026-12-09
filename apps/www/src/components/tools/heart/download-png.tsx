import type { VoidComponent } from "solid-js";

import { MenuItem } from "../menu-item";
import { getHeartSvgBlob } from "./utils";

const downloadHeartAsPng = async (): Promise<void> => {
	const svgBlob = getHeartSvgBlob();
	if (!svgBlob) {
		return;
	}

	const EXPORT_SIZE = 1920;
	const canvas = new OffscreenCanvas(EXPORT_SIZE, EXPORT_SIZE);
	const ctx = canvas.getContext("2d", { colorSpace: "srgb" });
	if (!ctx) {
		return;
	}

	const svgUrl = URL.createObjectURL(svgBlob);
	const image = new Image(EXPORT_SIZE, EXPORT_SIZE);

	// oxlint-disable-next-line promise/avoid-new
	await new Promise((resolve, reject) => {
		const handleLoad = (): void => {
			image.removeEventListener("load", handleLoad);
			ctx.drawImage(image, 0, 0);
			URL.revokeObjectURL(svgUrl);
			resolve(null);
		};
		image.addEventListener("load", handleLoad);
		image.addEventListener("error", reject);
		image.src = svgUrl;
	});

	const blob = await canvas.convertToBlob({ type: "image/png" });
	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = `julehjerter-${new Date().toISOString()}.png`;
	link.click();

	URL.revokeObjectURL(link.href);
};

const DownloadPng: VoidComponent = () => (
	<MenuItem
		type="item"
		title="Hent hjerte billede"
		icon="photo"
		onClick={() => {
			downloadHeartAsPng().catch(console.error);
		}}
	/>
);

export { DownloadPng };
