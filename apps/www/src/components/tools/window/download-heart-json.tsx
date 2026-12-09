import type { VoidComponent } from "solid-js";

import type { HeartInfo } from "@/lib/types";

import { MenuItem } from "../menu-item";

const downloadHeartAsJson = ({ heart }: HeartInfo): void => {
	const data = { hearts: [heart] };
	const blob = new Blob([JSON.stringify(data)], { type: "application/json" });

	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = `julehjerte-${new Date().toISOString()}.json`;
	link.click();

	URL.revokeObjectURL(link.href);
};

const DownloadHeartJson: VoidComponent<HeartInfo> = (props) => (
	<MenuItem
		type="item"
		title="Hent hjerte som rå fil"
		onClick={() => {
			downloadHeartAsJson(props);
		}}
	/>
);

export { DownloadHeartJson };
