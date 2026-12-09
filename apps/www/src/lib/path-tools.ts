import type { Command, Line, Point } from "@julehjerte/api/schemas";

import { SIZE } from "./const";
import { createPoint } from "./factories";

const applyToLinePoints = (line: Line, fn: (point: Point) => Point): Line => ({
	...line,
	start: fn(line.start),
	commands: line.commands.map((command) => ({
		...command,
		to: fn(command.to),
		...(command.type === "C" ? { cp1: fn(command.cp1), cp2: fn(command.cp2) } : {}),
	})),
});

const reverseCommands = (line: Line): Line => {
	const { start, commands } = line;
	const reversedCommands: Command[] = [];
	let previousPoint = start;

	for (const command of commands) {
		switch (command.type) {
			case "L": {
				reversedCommands.push({ type: "L", to: previousPoint });
				previousPoint = command.to;
				break;
			}
			case "C": {
				reversedCommands.push({ type: "C", cp1: command.cp2, cp2: command.cp1, to: previousPoint });
				previousPoint = command.to;
				break;
			}
			default: {
				break;
			}
		}
	}

	reversedCommands.reverse();

	return { ...line, start: previousPoint, commands: reversedCommands };
};

const flipX = (point: Point): Point => createPoint({ ...point, x: SIZE - point.x });
const flipY = (point: Point): Point => createPoint({ ...point, y: SIZE - point.y });

const flipHorizontal = (line: Line): Line => applyToLinePoints(line, flipX);
const flipVertical = (line: Line): Line => reverseCommands(applyToLinePoints(line, flipY));
const flipDirection = (line: Line, { vertical }: { vertical?: boolean } = {}): Line =>
	vertical ? flipVertical(line) : flipHorizontal(line);

const serializeCommands = (line: Line, reverse = false, type: "M" | "L" = "M"): string => {
	const { start, commands } = reverse ? reverseCommands(line) : line;

	return `${type} ${start.x} ${start.y} ${commands
		.map((command) => {
			switch (command.type) {
				case "L": {
					return `L${command.to.x},${command.to.y}`;
				}
				case "C": {
					return `C${command.cp1.x},${command.cp1.y} ${command.cp2.x},${command.cp2.y} ${command.to.x},${command.to.y}`;
				}
				default: {
					return "";
				}
			}
		})
		.join(" ")}`;
};

const rotate270AroundPivot = (point: Point, pivot: Point): Point => {
	// translate to pivot
	const toPivot: Point = createPoint({ ...point, x: point.x - pivot.x, y: point.y - pivot.y });

	// apply rotation vector
	const rotated: Point = createPoint({ ...point, x: -toPivot.y, y: toPivot.x });

	// translate back
	return createPoint({ ...point, x: rotated.x + pivot.x, y: rotated.y + pivot.y });
};

const centerPoint: Point = createPoint({ type: "to", x: SIZE * 0.5, y: SIZE * 0.5 });

const heartPath = (
	leftLines: Line[],
	rightLines: Line[],
	{ invert, flipRight }: { invert?: boolean; flipRight?: boolean } = {},
): string =>
	`M0,0 \
${invert ? "" : `L0,${SIZE}`} \
${leftLines
	.toSorted((a, b) => a.start.x - b.start.x)
	.map((line, index) => serializeCommands(line, index % 2 === (invert ? 1 : 0), "L"))
	.join(" ")} \
${leftLines.length % 2 === (invert ? 0 : 1) ? `L${SIZE},0` : ""} \
L${SIZE},${SIZE}\
${rightLines
	.toSorted((a, b) => (flipRight ? a.start.x - b.start.x : b.start.x - a.start.x))
	.map((line, index) => {
		const rotatedLine = applyToLinePoints(line, (point) =>
			rotate270AroundPivot(flipRight ? flipX(point) : point, centerPoint),
		);
		return serializeCommands(rotatedLine, index % 2 === 1, "L");
	})
	.join(" ")} \
${rightLines.length % 2 === 1 ? "L0,0" : ""} \
L${SIZE},0 A${SIZE * 0.5},${SIZE * 0.5} 0 0 0 0,0`;

// const fullHeartPath = (): string =>
// 	`M0,0 L0,${SIZE} L${SIZE},0 A${SIZE * 0.5},${SIZE * 0.5},0,0,0,${SIZE},0 A${SIZE * 0.5},${SIZE * 0.5},0,0,0,0,0`;

export { applyToLinePoints, flipDirection, heartPath, serializeCommands };
