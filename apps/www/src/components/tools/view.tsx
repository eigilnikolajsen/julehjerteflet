import type { VoidComponent } from "solid-js";
import { createMemo, createSignal } from "solid-js";

import { selection } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";

import { About } from "./about";
import { Divider } from "./divider";
import { Handle } from "./handle";
import { Asymmetrical } from "./heart/asymmetrical";
import { DeleteHeart } from "./heart/delete-heart";
import { DownloadPng } from "./heart/download-png";
import { DownloadPrint } from "./heart/download-print";
import { DownloadSvg } from "./heart/download-svg";
import { DuplicateHeart } from "./heart/duplicate-heart";
import { FlipRight } from "./heart/flip-right";
import { Invert } from "./heart/invert";
import { ColorLeft } from "./heart/left-color";
import { NewHeart } from "./heart/new-heart";
import { PublishHeart } from "./heart/publish-button";
import { ColorRight } from "./heart/right-color";
import { DeleteLines } from "./line/delete-lines";
import { DuplicateLines } from "./line/duplicate-lines";
import { FlipHorizontal } from "./line/flip-horizontal";
import { FlipVertical } from "./line/flip-vertical";
import { NewLine } from "./line/new-line";
import { NewLineRight } from "./line/new-line-right";
import { getLineIdsFromSelectedPoints } from "./line/utils";
import { MenuGroup } from "./menu-group";
import { AddPointAfter } from "./point/add-point-after";
import { AddPointBefore } from "./point/add-point-before";
import { AlignHorizontal } from "./point/align-horizontal";
import { AlignVertical } from "./point/align-vertical";
import { DeletePoints } from "./point/delete-points";
import { NudgeOne } from "./point/nudge-one";
import { NudgeTen } from "./point/nudge-ten";
import { ToggleCurve } from "./point/toggle-curve";
import { getPointsFromSelection } from "./point/utils";
import { CenterCanvas } from "./window/center-canvas";
import { DownloadHeartJson } from "./window/download-heart-json";
import { DownloadHeartsJson } from "./window/download-hearts-json";
import { Redo } from "./window/redo";
import { ResetSelection } from "./window/reset-selection";
import { ToggleCoordinates } from "./window/toggle-coordinates";
import { Undo } from "./window/undo";
import { UploadHeartsJson } from "./window/upload-hearts-json";

const Tools: VoidComponent<HeartInfo> = (props) => {
	const [parentRef, setParentRef] = createSignal<HTMLDivElement>();
	const pointPlural = createMemo(() => getPointsFromSelection(selection.pointIds).length > 1);
	const linePlural = createMemo(() => getLineIdsFromSelectedPoints().length > 1);

	return (
		<div
			class="pointer-events-none fixed inset-0 hide-scrollbar flex flex-col items-center overflow-y-scroll"
			ref={setParentRef}
		>
			<div class="min-h-[calc(100dvh-4rem)]" />

			<div class="pointer-events-auto relative inset-x-0 max-w-full p-2 pbe-1">
				<Handle parentRef={parentRef()} />

				<div class="relative hide-scrollbar flex min-h-fit max-w-full gap-2 overflow-x-scroll overflow-y-hidden rounded-xl border border-white/10 bg-linear-180 from-dark-green/30 to-darker-green/30 p-2 pbs-6 pbe-2 text-p text-white backdrop-blur-2xl">
					<MenuGroup title={pointPlural() ? "Punkter" : "Punkt"}>
						<AddPointBefore />

						<AddPointAfter />

						<NudgeOne />

						<NudgeTen />

						<ToggleCurve />

						<AlignHorizontal />

						<AlignVertical />

						<DeletePoints />
					</MenuGroup>

					<div class="mbe-1 min-h-full min-w-px bg-white/10" />

					<MenuGroup title={linePlural() ? "Streger" : "Streg"}>
						<NewLine {...props} />

						<NewLineRight {...props} />

						<DuplicateLines {...props} />

						<FlipHorizontal {...props} />

						<FlipVertical {...props} />

						<DeleteLines {...props} />
					</MenuGroup>

					<div class="mbe-1 min-h-full min-w-px bg-white/10" />

					<MenuGroup title="Hjerte">
						<ColorLeft {...props} />

						<ColorRight {...props} />

						<Asymmetrical {...props} />

						<FlipRight {...props} />

						<Invert {...props} />

						<Divider />

						<NewHeart />

						<DuplicateHeart {...props} />

						<DeleteHeart {...props} />

						<PublishHeart {...props} />

						<Divider />

						<DownloadPrint {...props} />

						<DownloadPng />

						<DownloadSvg />
					</MenuGroup>

					<div class="mbe-1 min-h-full min-w-px bg-white/10" />

					<MenuGroup title="Vindue">
						<Undo {...props} />

						<Redo {...props} />

						<CenterCanvas />

						<ResetSelection />

						<ToggleCoordinates />

						<Divider />

						<DownloadHeartJson {...props} />

						<DownloadHeartsJson />

						<UploadHeartsJson />
					</MenuGroup>
				</div>

				<About />
			</div>
		</div>
	);
};

export { Tools };
