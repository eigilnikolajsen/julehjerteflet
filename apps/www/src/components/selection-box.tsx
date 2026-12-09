import type { Heart, Point } from "@julehjerte/api/schemas";
import { DocumentEventListener } from "@solid-primitives/event-listener";
import type { VoidComponent } from "solid-js";
import { createSignal } from "solid-js";

import type { HeartInfo } from "@/lib/types";

import { clientStore, selection, setSelection } from "../lib/stores";

const MOVE_THRESHOLD = 10;

interface Marquee {
	pointerId: number;
	x: number;
	y: number;
	moved: boolean;
}

// Selection is client space. getScreenCTM maps local user units through the canvas
// translate/scale and the SVG viewBox scale.
const selectionContains = (point: Point, svg: SVGSVGElement): boolean => {
	const ctm = svg.getScreenCTM();
	if (!ctm) {
		return false;
	}

	const local = svg.createSVGPoint();
	local.x = point.x;
	local.y = point.y;
	const screen = local.matrixTransform(ctm);
	const { x, y, width, height } = selection.box;

	return screen.x >= x && screen.x <= x + width && screen.y >= y && screen.y <= y + height;
};

const clearBox = (): void => {
	setSelection((draft) => {
		draft.box.width = 0;
		draft.box.height = 0;
	});
};

const commitMarquee = (heart: Heart): void => {
	const leftSvg = document.querySelector("[data-ref='template-svg']");
	const rightSvg = document.querySelector("[data-ref='template-svg'][data-right]");

	setSelection((draft) => {
		for (const line of heart.lines) {
			const svg = line.right ? rightSvg : leftSvg;
			if (!(svg instanceof SVGSVGElement)) {
				continue;
			}

			if (!draft.pointIds.includes(line.start.id) && selectionContains(line.start, svg)) {
				draft.pointIds.push(line.start.id);
			}

			for (const command of line.commands) {
				if (!draft.pointIds.includes(command.to.id) && selectionContains(command.to, svg)) {
					draft.pointIds.push(command.to.id);
				}

				if (command.type === "C") {
					if (!draft.pointIds.includes(command.cp1.id) && selectionContains(command.cp1, svg)) {
						draft.pointIds.push(command.cp1.id);
					}

					if (!draft.pointIds.includes(command.cp2.id) && selectionContains(command.cp2, svg)) {
						draft.pointIds.push(command.cp2.id);
					}
				}
			}
		}

		draft.box.width = 0;
		draft.box.height = 0;
	});
};

const SelectionBox: VoidComponent<HeartInfo> = (props) => {
	const pointers = new Set<number>();
	const [marquee, setMarquee] = createSignal<Marquee | null>(null);

	const cancelMarquee = (): void => {
		if (!marquee()) {
			return;
		}
		setMarquee(null);
		clearBox();
	};

	const endPointer = (event: PointerEvent): void => {
		pointers.delete(event.pointerId);
		const active = marquee();
		if (!active || event.pointerId !== active.pointerId) {
			return;
		}

		setMarquee(null);
		if (active.moved) {
			commitMarquee(props.heart);
			return;
		}

		setSelection((draft) => {
			draft.pointIds = [];
			draft.box.width = 0;
			draft.box.height = 0;
		});
	};

	return (
		<>
			<DocumentEventListener
				onPointerdown={(event) => {
					pointers.add(event.pointerId);
					if (pointers.size !== 1) {
						cancelMarquee();
						return;
					}

					const { target } = event;
					const targetIsTemplate =
						target instanceof SVGPathElement && target.dataset.templateOutline === "";
					if (!targetIsTemplate || clientStore.spaceIsPressed) {
						return;
					}

					setMarquee({
						pointerId: event.pointerId,
						x: event.clientX,
						y: event.clientY,
						moved: false,
					});
				}}
				onPointermove={(event) => {
					const active = marquee();
					if (!active || event.pointerId !== active.pointerId || pointers.size !== 1) {
						return;
					}

					const width = Math.abs(active.x - event.clientX);
					const height = Math.abs(active.y - event.clientY);
					if (!active.moved && (width > MOVE_THRESHOLD || height > MOVE_THRESHOLD)) {
						setMarquee({ ...active, moved: true });
					}

					setSelection((draft) => {
						draft.box.x = active.x < event.clientX ? active.x : event.clientX;
						draft.box.y = active.y < event.clientY ? active.y : event.clientY;
						draft.box.width = width;
						draft.box.height = height;
					});
				}}
				onPointerup={endPointer}
				onPointercancel={endPointer}
			/>

			<div
				class="fixed inset-s-0 inset-bs-0 border border-white/20 bg-white/10"
				style={{
					transform: `translate(${selection.box.x}px, ${selection.box.y}px)`,
					width: `${selection.box.width}px`,
					height: `${selection.box.height}px`,
					opacity: selection.box.width === 0 || selection.box.height === 0 ? 0 : 1,
				}}
			/>
		</>
	);
};

export { SelectionBox };
