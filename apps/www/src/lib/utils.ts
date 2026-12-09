import { getPointsFromSelection } from "../components/tools/point/utils";
import { SIZE } from "./const";
import { createPoint } from "./factories";
import { clientStore, selection, setClientStore, setHearts, setSelection } from "./stores";
import { save } from "./undo";

const toggleSelectedPointId = (id: string): void => {
	setSelection((draft) => {
		const included = draft.pointIds.includes(id);
		if (included) {
			const index = draft.pointIds.indexOf(id);
			if (index === -1) {
				return;
			}
			draft.pointIds.splice(index, 1);
		} else {
			draft.pointIds.push(id);
		}
	});
};

const clamp = (value: number): number => Math.round(Math.max(0, Math.min(SIZE, value)));

const clientToSvg = (
	svg: SVGSVGElement,
	clientX: number,
	clientY: number,
): DOMPoint | undefined => {
	const point = svg.createSVGPoint();
	point.x = clientX;
	point.y = clientY;
	const ctm = svg.getScreenCTM();
	if (!ctm) {
		return;
	}
	return point.matrixTransform(ctm.inverse());
};

const onPointerDown = (event: PointerEvent): void => {
	const { target } = event;
	if (!(target instanceof SVGElement)) {
		return;
	}

	const svg = target.closest("svg");
	if (!svg) {
		return;
	}

	const origin = clientToSvg(svg, event.clientX, event.clientY);
	if (!origin) {
		return;
	}

	const pointOrigins = getPointsFromSelection(selection.pointIds).flatMap(({ point, ...rest }) =>
		point ? [Object.assign(rest, { point: createPoint(point) })] : [],
	);

	let moved = false;
	const MOVE_THRESHOLD = 3;

	const moveHandler = ({ clientX, clientY }: PointerEvent): void => {
		if (
			Math.abs(event.clientX - clientX) > MOVE_THRESHOLD ||
			Math.abs(event.clientY - clientY) > MOVE_THRESHOLD
		) {
			moved = true;

			if (!clientStore.isDragging) {
				setClientStore((draft) => {
					draft.isDragging = true;
				});
			}
		}

		const cursor = clientToSvg(svg, clientX, clientY);
		if (!cursor) {
			return;
		}

		const dx = cursor.x - origin.x;
		const dy = cursor.y - origin.y;

		setHearts((draft) => {
			// move only x if start or end point is present
			const pointsIncludeStartOrEnd = pointOrigins.some(
				({ heartIndex, lineIndex, commandIndex, point }) =>
					point.type === "start" ||
					(commandIndex === (draft[heartIndex]?.lines[lineIndex]?.commands.length ?? -1) - 1 &&
						point.type !== "cp1" &&
						point.type !== "cp2"),
			);

			for (const { heartIndex, lineIndex, commandIndex, point } of pointOrigins) {
				const line = draft[heartIndex]?.lines[lineIndex];
				if (!line) {
					continue;
				}

				if (point.type === "start") {
					line.start.x = clamp(point.x + dx);
					continue;
				}

				const command = line.commands[commandIndex];
				if (!command) {
					continue;
				}

				if (point.type === "to") {
					command.to.x = clamp(point.x + dx);
					if (!pointsIncludeStartOrEnd) {
						command.to.y = clamp(point.y + dy);
					}
					continue;
				}

				if (command.type === "C") {
					command[point.type].x = clamp(point.x + dx);
					if (!pointsIncludeStartOrEnd) {
						command[point.type].y = clamp(point.y + dy);
					}
				}
			}
		});
	};

	const upHandler = (): void => {
		globalThis.removeEventListener("pointermove", moveHandler);
		globalThis.removeEventListener("pointerup", upHandler);

		if (!moved) {
			const { id, ids } = target.dataset;
			if (id) {
				toggleSelectedPointId(id);
			}
			const pointIds = ids?.split(",") ?? [];
			if (pointIds.length > 0) {
				setSelection((draft) => {
					if (pointIds.every((pId) => draft.pointIds.includes(pId))) {
						draft.pointIds = draft.pointIds.filter((pId) => !pointIds.includes(pId));
					} else {
						draft.pointIds.push(...pointIds);
					}
				});
			}
		}

		setTimeout(() => {
			setClientStore((draft) => {
				draft.isDragging = false;
			});
		}, 50);

		save();
	};

	globalThis.addEventListener("pointermove", moveHandler);
	globalThis.addEventListener("pointerup", upHandler);
};

const isMac = (): boolean => /mac/iu.test(navigator.platform);

export { isMac, onPointerDown };
