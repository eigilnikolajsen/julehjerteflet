import type { Point } from "@julehjerte/api/schemas";

import { createPoint } from "@/lib/factories";
import { hearts, selection, setHearts, setSelection } from "@/lib/stores";

interface PointInfo {
	heartIndex: number;
	lineIndex: number;
	commandIndex: number;
	point?: Point;
}

const getPointsFromSelection = (ids: string[]): PointInfo[] => {
	const pointInfos: PointInfo[] = [];

	for (const [heartIndex, heart] of hearts.entries()) {
		for (const [lineIndex, line] of heart.lines.entries()) {
			if (ids.includes(line.start.id)) {
				pointInfos.push({ heartIndex, lineIndex, commandIndex: -1, point: line.start });
			}

			for (const [commandIndex, command] of line.commands.entries()) {
				if (ids.includes(command.to.id)) {
					pointInfos.push({ heartIndex, lineIndex, commandIndex, point: command.to });
				}

				if (command.type === "C") {
					if (ids.includes(command.cp1.id)) {
						pointInfos.push({ heartIndex, lineIndex, commandIndex, point: command.cp1 });
					}

					if (ids.includes(command.cp2.id)) {
						pointInfos.push({ heartIndex, lineIndex, commandIndex, point: command.cp2 });
					}
				}
			}
		}
	}

	return pointInfos;
};

const getMiddlePoint = (pointA: Point, pointB: Point): Point =>
	createPoint({
		type: "to",
		x: Math.round(pointA.x - (pointA.x - pointB.x) * 0.5),
		y: Math.round(pointA.y - (pointA.y - pointB.y) * 0.5),
	});

const addCommandsToSelection = ({ before = false }: { before?: boolean } = {}): void => {
	const createPointIds: string[] = [];

	setHearts((draft) => {
		for (const { lineIndex, heartIndex, commandIndex, point } of getPointsFromSelection(
			selection.pointIds,
		).toReversed()) {
			const line = draft[heartIndex]?.lines[lineIndex];
			if (!line || !point) {
				continue;
			}

			if (before && (point.type === "start" || commandIndex === -1)) {
				continue;
			}

			const indexDelta = before ? 0 : 1;
			const pointA = line.commands[commandIndex + indexDelta - 1]?.to ?? line.start;
			const pointB = line.commands[commandIndex + indexDelta]?.to;
			if (!pointB) {
				continue;
			}

			const middlePoint = getMiddlePoint(pointA, pointB);
			createPointIds.push(middlePoint.id);
			line.commands.splice(commandIndex + indexDelta, 0, { type: "L", to: middlePoint });
		}
	});

	setSelection((draft) => {
		draft.pointIds.push(...createPointIds);
	});
};

const alignSelectedPoints = ({
	direction,
	align,
}: {
	direction: "x" | "y";
	align: "start" | "center" | "end";
}): void => {
	setHearts((draft) => {
		const selectedPointInfos = getPointsFromSelection(selection.pointIds);

		const coordinates = selectedPointInfos
			.map((i) => i.point?.[direction])
			.filter((c) => c !== undefined);
		const start = Math.min(...coordinates);
		const end = Math.max(...coordinates);
		const center = Math.round(start + (end - start) * 0.5);
		const targetLookup = { start, center, end } as const;
		const target = targetLookup[align];

		for (const { lineIndex, heartIndex, commandIndex, point } of selectedPointInfos) {
			if (!point) {
				continue;
			}

			const line = draft[heartIndex]?.lines[lineIndex];
			if (!line) {
				continue;
			}
			const command = line.commands[commandIndex];

			if (point.type === "start") {
				if (direction === "x") {
					line.start.x = target;
				}
				continue;
			}
			if (!command) {
				continue;
			}
			if (point.type === "to") {
				if (direction === "y" && commandIndex === line.commands.length - 1) {
					continue;
				}
				command.to[direction] = target;
				continue;
			}
			if (command.type === "C") {
				command[point.type][direction] = target;
			}
		}
	});
};

const nudgeSelectedPoints = ({ direction, step }: { direction: "x" | "y"; step: number }): void => {
	setHearts((draft) => {
		const selectedPointInfos = getPointsFromSelection(selection.pointIds);
		for (const { lineIndex, heartIndex, commandIndex, point } of selectedPointInfos) {
			if (!point) {
				continue;
			}

			const line = draft[heartIndex]?.lines[lineIndex];
			if (!line) {
				continue;
			}
			const command = line.commands[commandIndex];

			if (point.type === "start") {
				if (direction === "x") {
					line.start.x += step;
				}
				continue;
			}
			if (!command) {
				continue;
			}
			if (point.type === "to") {
				if (direction === "y" && commandIndex === line.commands.length - 1) {
					continue;
				}
				command.to[direction] += step;
				continue;
			}
			if (command.type === "C") {
				command[point.type][direction] += step;
			}
		}
	});
};

export { addCommandsToSelection, alignSelectedPoints, getPointsFromSelection, nudgeSelectedPoints };
