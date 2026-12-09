import type { VoidComponent } from "solid-js";

import { MenuItem } from "../menu-item";
import { getHeartSvgBlob } from "./utils";

const downloadHeartAsSvg = (): void => {
	const svgBlob = getHeartSvgBlob();
	if (!svgBlob) {
		return;
	}
	const link = document.createElement("a");
	link.href = URL.createObjectURL(svgBlob);
	link.download = `julehjerter-${new Date().toISOString()}.svg`;
	link.click();

	URL.revokeObjectURL(link.href);
};

const DownloadSvg: VoidComponent = () => (
	<MenuItem
		type="item"
		title="Hent hjerte vektor"
		icon="file-vector"
		onClick={() => {
			downloadHeartAsSvg();
		}}
	/>
);

export { DownloadSvg };
