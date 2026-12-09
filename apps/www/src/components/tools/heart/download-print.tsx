import type { VoidComponent } from "solid-js";
import { For } from "solid-js";

import { HALF_HEART_PATH, SIZE } from "@/lib/const";
import { serializeCommands } from "@/lib/path-tools";
import { clientStore, setClientStore } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";

import { MenuItem } from "../menu-item";

const downloadHeartAsPdf = async (
	{ heart }: HeartInfo,
	{ widthMm }: { widthMm: number },
): Promise<void> => {
	const MM = 72 / 25.4;
	const { LineCapStyle, PDFDocument, PageSizes, degrees, rgb } = await import("pdf-lib");
	const pdf = await PDFDocument.create();
	const page = pdf.addPage(PageSizes.A4);
	const { width, height } = page.getSize();
	const drawWidth = widthMm * MM;
	const gap = 6 * MM;
	const scale = drawWidth / SIZE;
	const leftLines = heart.lines.filter((l) => !l.right);
	const rightLines = heart.asymmetrical ? heart.lines.filter((l) => l.right) : leftLines;
	const options = {
		scale,
		x: width * 0.5 + drawWidth * 0.25,
		rotate: degrees(-90),
		borderColor: rgb(0, 0, 0),
		borderWidth: 1.25 / scale,
		borderLineCap: LineCapStyle.Round,
	};

	const leftOptions = { ...options, y: height * 0.5 + drawWidth + gap };
	for (const path of [HALF_HEART_PATH, ...leftLines.map((line) => serializeCommands(line))]) {
		page.drawSvgPath(path, leftOptions);
	}

	const rightOptions = { ...options, y: height * 0.5 - gap };
	for (const path of [HALF_HEART_PATH, ...rightLines.map((line) => serializeCommands(line))]) {
		page.drawSvgPath(path, rightOptions);
	}

	const bytes = await pdf.save();
	const pdfBytes = new Uint8Array(bytes.byteLength);
	pdfBytes.set(bytes);
	const link = document.createElement("a");
	link.href = URL.createObjectURL(new Blob([pdfBytes], { type: "application/pdf" }));
	link.download = `julehjerter-${new Date().toISOString()}.pdf`;
	link.click();
	URL.revokeObjectURL(link.href);
};

const DownloadPrint: VoidComponent<HeartInfo> = (props) => (
	<div class="relative flex w-full items-center">
		<MenuItem
			type="item"
			title="Hent hjerte print"
			icon="printer"
			kbd={{
				pressed(event) {
					const isMac = /mac/iu.test(navigator.platform);
					if (
						(isMac &&
							!event.shiftKey &&
							!event.ctrlKey &&
							event.metaKey &&
							event.key.toUpperCase() === "P") ||
						(!isMac &&
							!event.shiftKey &&
							event.ctrlKey &&
							!event.metaKey &&
							event.key.toUpperCase() === "P")
					) {
						event.preventDefault();
						return true;
					}
					return false;
				},
			}}
			onClick={() => {
				downloadHeartAsPdf(props, { widthMm: clientStore.exportWidthMm }).catch(console.error);
			}}
		/>

		<label class="absolute inset-e-0 mx-1 flex h-fit min-w-max items-center gap-1 rounded-md border px-1 py-0.5 text-small opacity-50 focus-within:opacity-100 hover:opacity-100">
			<select
				onChange={(event) => {
					const value = Number(event.currentTarget.value);
					setClientStore((draft) => {
						draft.exportWidthMm = value;
					});
				}}
				class="sr-only"
			>
				<For each={Array.from({ length: 21 })}>
					{(_, index) => (
						<option selected={clientStore.exportWidthMm === index() * 5 + 30}>
							{index() * 5 + 30}
						</option>
					)}
				</For>
			</select>

			<span>{clientStore.exportWidthMm}mm bred</span>
		</label>
	</div>
);

export { DownloadPrint };
