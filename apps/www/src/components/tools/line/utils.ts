import type { Line, Point } from "@julehjerte/api/schemas";

import { getHeart } from "@/components/tools/heart/utils";
import { SIZE } from "@/lib/const";
import { createLine, createPoint } from "@/lib/factories";
import { setHeart } from "@/lib/hooks";
import { selection, setSelection } from "@/lib/stores";
import type { HeartInfo } from "@/lib/types";

interface LineInfo {
	heartIndex: number;
	lineIndex: number;
	line?: Line;
}

const everyPointInLine = (line: Line, condition: (point: Point) => boolean): boolean =>
	condition(line.start) &&
	line.commands.every(
		(c) => condition(c.to) && (c.type === "C" ? condition(c.cp1) && condition(c.cp2) : true),
	);

const somePointInLine = (line: Line, condition: (point: Point) => boolean): boolean =>
	condition(line.start) ||
	line.commands.some(
		(c) => condition(c.to) || (c.type === "C" && (condition(c.cp1) || condition(c.cp2))),
	);

const getLinesFromSelectedPoints = (): Line[] =>
	getHeart()?.lines.filter((line) =>
		everyPointInLine(line, (p) => selection.pointIds.includes(p.id)),
	) ?? [];

const getLineIdsFromSelectedPoints = (): string[] =>
	getHeart()?.lines.flatMap((line) =>
		everyPointInLine(line, (p) => selection.pointIds.includes(p.id)) ? [line.id] : [],
	) ?? [];

const getLineFromId = ({ heart, heartIndex }: HeartInfo, id: string): LineInfo => {
	const lineIndex = heart.lines.findIndex((line) => line.id === id);
	return { heartIndex, lineIndex, line: heart.lines[lineIndex] };
};

const getPointIdsFromLine = (line: Line): string[] => [
	line.start.id,
	...line.commands.flatMap((c) => [c.to.id, ...(c.type === "C" ? [c.cp1.id, c.cp2.id] : [])]),
];

const addLine = (heartInfo: HeartInfo, { right = false }: { right?: boolean } = {}): void => {
	const line = createLine({
		start: createPoint({ type: "start", x: SIZE * 0.5, y: 0 }),
		commands: [{ type: "L", to: createPoint({ type: "to", x: SIZE * 0.5, y: SIZE }) }],
		right,
	});

	setHeart(heartInfo, (heart) => {
		heart.lines.push(line);
	});

	setSelection((draft) => {
		draft.pointIds = getPointIdsFromLine(line);
	});
};

export {
	addLine,
	getLineFromId,
	getLineIdsFromSelectedPoints,
	getLinesFromSelectedPoints,
	getPointIdsFromLine,
	somePointInLine,
};
