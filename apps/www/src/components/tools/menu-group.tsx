import type { ParentComponent } from "solid-js";

interface Props {
	title: string;
}

const MenuGroup: ParentComponent<Props> = (props) => (
	<div class="flex min-h-fit min-w-48 flex-col items-center gap-px">
		<p class="mbe-1 w-full px-1 text-left text-small opacity-70">{props.title}</p>

		{props.children}
	</div>
);

export { MenuGroup };
