import type { VoidComponent } from "solid-js";

import { MenuItem } from "../menu-item";
import { addHeart } from "./utils";

const NewHeart: VoidComponent = () => (
	<MenuItem type="item" title="Nyt hjerte" icon="plus" onClick={addHeart} />
);

export { NewHeart };
