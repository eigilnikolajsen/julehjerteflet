import type { VoidComponent } from "solid-js";

import { hearts } from "@/lib/stores";

import { MenuItem } from "../menu-item";

const downloadHeartsAsJson = (): void => {
	const data = { hearts };
	const blob = new Blob([JSON.stringify(data)], { type: "application/json" });

	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = `julehjerte-${new Date().toISOString()}.json`;
	link.click();

	URL.revokeObjectURL(link.href);
};

const DownloadHeartsJson: VoidComponent = () => (
	<MenuItem
		type="item"
		title="Hent 'Min samling' som rå fil"
		onClick={() => {
			downloadHeartsAsJson();
		}}
	/>
);

export { DownloadHeartsJson };
