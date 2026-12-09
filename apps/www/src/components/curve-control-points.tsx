import type { CurveCommand, Line } from "@julehjerte/api/schemas";
import type { VoidComponent } from "solid-js";
import { createMemo } from "solid-js";

import { clientStore, selection } from "@/lib/stores";

import { uiScale } from "../lib/hooks";
import { onPointerDown } from "../lib/utils";
import { PointCoordinates } from "./point-coordinates";

interface Props {
	line: Line;
	command: CurveCommand;
	index: number;
}

const CurveControlPoints: VoidComponent<Props> = (props) => {
	const previousCommand = createMemo(() => props.line.commands[props.index - 1]);
	const previousPoint = createMemo(() => previousCommand()?.to ?? props.line.start);

	return (
		<>
			{/* Handle Curve Control Point 1 line */}
			<line
				x1={props.command.cp1.x}
				y1={props.command.cp1.y}
				x2={previousPoint().x}
				y2={previousPoint().y}
				stroke="#ffffff80"
				stroke-width={0.375 * uiScale()}
				stroke-dasharray={`${uiScale() * 0.75},${uiScale() * 0.75}`}
				class="pointer-events-none"
			/>

			{/* Handle Curve Control Point 1 Circle */}
			<rect
				x={props.command.cp1.x - 2 * uiScale()}
				y={props.command.cp1.y - 2 * uiScale()}
				width={4 * uiScale()}
				height={4 * uiScale()}
				transform={`rotate(${
					Math.atan2(
						props.command.cp1.y - previousPoint().y,
						props.command.cp1.x - previousPoint().x,
					) *
						(180 / Math.PI) +
					45
				})`}
				transform-origin="center"
				class={[
					"fill-light-green transform-fill",
					selection.pointIds.includes(props.command.cp1.id)
						? "cursor-move fill-light-green"
						: "cursor-pointer fill-transparent",
				]}
				data-id={props.command.cp1.id}
				onPointerDown={onPointerDown}
			/>
			<rect
				x={props.command.cp1.x - 0.75 * uiScale()}
				y={props.command.cp1.y - 0.75 * uiScale()}
				width={1.5 * uiScale()}
				height={1.5 * uiScale()}
				transform={`rotate(${
					Math.atan2(
						props.command.cp1.y - previousPoint().y,
						props.command.cp1.x - previousPoint().x,
					) *
						(180 / Math.PI) +
					45
				})`}
				transform-origin="center"
				fill="white"
				class="no-interaction transform-fill"
			/>
			<PointCoordinates
				x={props.command.cp1.x}
				y={props.command.cp1.y}
				class={[
					"no-interaction",
					!clientStore.showCoordinates &&
						!selection.pointIds.includes(props.command.cp1.id) &&
						"hidden",
				]}
			/>

			{/* Handle Curve Control Point 2 line */}
			<line
				x1={props.command.cp2.x}
				y1={props.command.cp2.y}
				x2={props.command.to.x}
				y2={props.command.to.y}
				stroke="#ffffff80"
				stroke-width={0.375 * uiScale()}
				stroke-dasharray={`${uiScale() * 0.75},${uiScale() * 0.75}`}
				class="pointer-events-none"
			/>

			{/* Handle Curve Control Point 2 Circle */}
			<rect
				x={props.command.cp2.x - 2 * uiScale()}
				y={props.command.cp2.y - 2 * uiScale()}
				width={4 * uiScale()}
				height={4 * uiScale()}
				transform={`rotate(${
					Math.atan2(
						props.command.cp2.y - props.command.to.y,
						props.command.cp2.x - props.command.to.x,
					) *
						(180 / Math.PI) +
					45
				})`}
				transform-origin="center"
				class={[
					"fill-light-green transform-fill",
					selection.pointIds.includes(props.command.cp2.id)
						? "cursor-move fill-light-green"
						: "cursor-pointer fill-transparent",
				]}
				data-id={props.command.cp2.id}
				onPointerDown={onPointerDown}
			/>
			<rect
				x={props.command.cp2.x - 0.75 * uiScale()}
				y={props.command.cp2.y - 0.75 * uiScale()}
				width={1.5 * uiScale()}
				height={1.5 * uiScale()}
				transform={`rotate(${
					Math.atan2(
						props.command.cp2.y - props.command.to.y,
						props.command.cp2.x - props.command.to.x,
					) *
						(180 / Math.PI) +
					45
				})`}
				transform-origin="center"
				fill="white"
				class="no-interaction transform-fill"
			/>
			<PointCoordinates
				x={props.command.cp2.x}
				y={props.command.cp2.y}
				class={[
					"no-interaction",
					!clientStore.showCoordinates &&
						!selection.pointIds.includes(props.command.cp2.id) &&
						"hidden",
				]}
			/>
		</>
	);
};

export { CurveControlPoints };
