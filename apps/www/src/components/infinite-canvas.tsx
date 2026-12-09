import type { ParentComponent } from "solid-js";
import { createSignal, onSettled } from "solid-js";

import { centerCanvas } from "@/components/tools/window/utils";

import { clientStore, setClientStore } from "../lib/stores";

interface Point {
	x: number;
	y: number;
}

const getDistance = (p1: Point, p2: Point): number => Math.hypot(p2.x - p1.x, p2.y - p1.y);
const getCenter = (p1: Point, p2: Point): Point => ({ x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 });

const handleKeyDown = (event: KeyboardEvent): void => {
	if (
		event.code === "Space" &&
		!event.repeat &&
		!(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
	) {
		setClientStore((draft) => {
			draft.spaceIsPressed = true;
		});
	}
};

const InfiniteCanvas: ParentComponent = (props) => {
	const [containerRef, setContainerRef] = createSignal<HTMLDivElement>();
	const [isPanning, setIsPanning] = createSignal(false);

	const activePointers = new Map<number, Point>();
	let pinch: { distance: number; zoom: number; center: Point; pan: Point } | null = null;

	const handleKeyUp = (event: KeyboardEvent): void => {
		if (event.code === "Space") {
			setClientStore((draft) => {
				draft.spaceIsPressed = false;
			});
			if (isPanning()) {
				setIsPanning(false);
			}
		}
	};

	onSettled(() => {
		if (clientStore.pan.x === 0 && clientStore.pan.y === 0) {
			centerCanvas();
		}

		globalThis.addEventListener("keydown", handleKeyDown);
		globalThis.addEventListener("keyup", handleKeyUp);

		return (): void => {
			globalThis.removeEventListener("keydown", handleKeyDown);
			globalThis.removeEventListener("keyup", handleKeyUp);
		};
	});

	const handleWheel = (event: WheelEvent): void => {
		const containerElement = containerRef();
		if (!containerElement) {
			return;
		}

		event.preventDefault();

		if (event.ctrlKey || event.metaKey) {
			// Zoom
			const zoomSensitivity = 0.01;
			const delta = -event.deltaY * zoomSensitivity;
			const newZoom = Math.max(0.1, Math.min(10, clientStore.zoom * (1 + delta)));

			// Calculate zoom around mouse position
			const rect = containerElement.getBoundingClientRect();
			const mouseX = event.clientX - rect.left;
			const mouseY = event.clientY - rect.top;

			// Convert mouse position to canvas coordinates
			const canvasX = (mouseX - clientStore.pan.x) / clientStore.zoom;
			const canvasY = (mouseY - clientStore.pan.y) / clientStore.zoom;

			setClientStore((draft) => {
				// Update zoom
				draft.zoom = newZoom;

				// Adjust pan to keep mouse position stable
				draft.pan.x = mouseX - canvasX * newZoom;
				draft.pan.y = mouseY - canvasY * newZoom;
			});
		} else {
			// Pan
			setClientStore((draft) => {
				draft.pan.x -= event.deltaX;
				draft.pan.y -= event.deltaY;
			});
		}
	};

	const handlePointerDown = (event: PointerEvent): void => {
		const containerElement = containerRef();
		if (!containerElement || !(event.target instanceof Element)) {
			return;
		}

		event.target.setPointerCapture(event.pointerId);
		activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

		if (activePointers.size === 2) {
			const [pointA, pointB] = [...activePointers.values()];
			if (!pointA || !pointB) {
				return;
			}

			pinch = {
				distance: getDistance(pointA, pointB),
				zoom: clientStore.zoom,
				center: getCenter(pointA, pointB),
				pan: { x: clientStore.pan.x, y: clientStore.pan.y },
			};
			setIsPanning(false);
			return;
		}

		// Middle mouse or Space+Left mouse or Background Left Mouse
		const isMiddleClick = event.button === 1;
		const isLeftClick = event.button === 0;
		const isBackgroundClick = event.target === containerElement;

		if (isMiddleClick || (isLeftClick && (clientStore.spaceIsPressed || isBackgroundClick))) {
			setIsPanning(true);
			event.preventDefault();
		}
	};

	const handlePointerMove = (event: PointerEvent): void => {
		if (activePointers.has(event.pointerId)) {
			activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		}

		if (activePointers.size === 2 && pinch) {
			const containerElement = containerRef();
			const points = [...activePointers.values()];
			if (!containerElement || !points[0] || !points[1] || pinch.distance === 0) {
				return;
			}

			const currentDistance = getDistance(points[0], points[1]);
			const center = getCenter(points[0], points[1]);
			const newZoom = Math.max(0.1, Math.min(10, pinch.zoom * (currentDistance / pinch.distance)));
			const rect = containerElement.getBoundingClientRect();
			const canvasX = (pinch.center.x - rect.left - pinch.pan.x) / pinch.zoom;
			const canvasY = (pinch.center.y - rect.top - pinch.pan.y) / pinch.zoom;

			setClientStore((draft) => {
				draft.zoom = newZoom;
				draft.pan.x = center.x - rect.left - canvasX * newZoom;
				draft.pan.y = center.y - rect.top - canvasY * newZoom;
			});

			return;
		}

		if (!isPanning()) {
			return;
		}

		setClientStore((draft) => {
			draft.pan.x += event.movementX;
			draft.pan.y += event.movementY;
		});
	};

	const handlePointerUp = (event: PointerEvent): void => {
		if (!(event.target instanceof Element)) {
			return;
		}

		event.target.releasePointerCapture(event.pointerId);
		activePointers.delete(event.pointerId);

		if (activePointers.size < 2) {
			pinch = null;
		}

		if (activePointers.size === 0) {
			setIsPanning(false);
		}
	};

	return (
		<div
			ref={setContainerRef}
			id="infinite-canvas"
			class="absolute inset-0 touch-none overflow-hidden"
			onWheel={handleWheel}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={handlePointerUp}
			onPointerCancel={handlePointerUp}
			onPointerLeave={handlePointerUp}
			style={{ cursor: isPanning() ? "grabbing" : clientStore.spaceIsPressed ? "grab" : "default" }}
		>
			<div
				class="absolute origin-top-left will-change-transform"
				style={{
					transform: `translate(${clientStore.pan.x}px, ${clientStore.pan.y}px) scale(${clientStore.zoom})`,
				}}
			>
				{props.children}
			</div>
		</div>
	);
};

export { InfiniteCanvas };
