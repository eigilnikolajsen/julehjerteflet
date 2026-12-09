import type { Heart, Line as LineType } from "@julehjerte/api/schemas";
import type { VoidComponent } from "solid-js";
import { createMemo, For, Show } from "solid-js";

import { uiScale } from "../lib/hooks";
import { serializeCommands } from "../lib/path-tools";
import { clientStore, selection } from "../lib/stores";
import { onPointerDown } from "../lib/utils";
import { CurveControlPoints } from "./curve-control-points";
import { PointCoordinates } from "./point-coordinates";
import { getLineIdsFromSelectedPoints, getPointIdsFromLine } from "./tools/line/utils";

interface Props {
	heart: Heart;
	line: LineType;
	commandIndex: number;
}

const Line: VoidComponent<Props> = (props) => {
	const lineSelected = createMemo(() => getLineIdsFromSelectedPoints().includes(props.line.id));
	const startSelected = createMemo(() => selection.pointIds.includes(props.line.start.id));
	const path = createMemo(() => serializeCommands(props.line));

	return (
		<>
			{/* Path */}
			<path
				d={path()}
				stroke-width={4 * uiScale()}
				stroke-linecap="round"
				stroke-linejoin="round"
				class={[
					"fill-none",
					lineSelected()
						? "cursor-ew-resize stroke-light-green"
						: "cursor-pointer stroke-transparent",
				]}
				data-ids={getPointIdsFromLine(props.line).join(",")}
				onPointerDown={onPointerDown}
			/>
			<path
				d={path()}
				stroke-width={uiScale()}
				stroke-linecap="round"
				stroke-linejoin="round"
				fill="none"
				stroke="white"
				class="no-interaction"
			/>

			{/* First point */}
			<circle
				cx={props.line.start.x}
				cy={props.line.start.y}
				r={2.5 * uiScale()}
				class={[
					startSelected() ? "cursor-ew-resize fill-light-green" : "cursor-pointer fill-transparent",
				]}
				data-id={props.line.start.id}
				onPointerDown={onPointerDown}
			/>
			<circle
				cx={props.line.start.x}
				cy={props.line.start.y}
				r={uiScale()}
				class="no-interaction fill-white"
			/>
			<PointCoordinates
				x={props.line.start.x}
				y={props.line.start.y}
				class={["no-interaction", !clientStore.showCoordinates && !startSelected() && "hidden"]}
			/>

			{/* Commands */}
			<For each={props.line.commands}>
				{(command, index) => (
					<>
						<Show when={command.type === "C" ? command : null}>
							{(cCommand) => (
								<CurveControlPoints command={cCommand()} line={props.line} index={index()} />
							)}
						</Show>

						<circle
							cx={command.to.x}
							cy={command.to.y}
							r={2.5 * uiScale()}
							class={[
								selection.pointIds.includes(command.to.id)
									? "cursor-move fill-light-green data-is-last-command:cursor-ew-resize"
									: "cursor-pointer fill-transparent",
							]}
							data-id={command.to.id}
							data-is-last-command={index() === props.line.commands.length - 1 ? "" : undefined}
							onPointerDown={onPointerDown}
						/>
						<circle
							cx={command.to.x}
							cy={command.to.y}
							r={uiScale()}
							fill="white"
							class="no-interaction"
						/>
						<PointCoordinates
							x={command.to.x}
							y={command.to.y}
							class={[
								"no-interaction",
								!clientStore.showCoordinates &&
									!selection.pointIds.includes(command.to.id) &&
									"hidden",
							]}
						/>
					</>
				)}
			</For>
		</>
	);
};

export { Line };
