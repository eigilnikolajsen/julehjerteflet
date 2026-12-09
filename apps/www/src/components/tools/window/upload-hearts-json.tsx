import { heartSchema } from "@julehjerte/api/schemas";
import type { VoidComponent } from "solid-js";
import * as v from "valibot";

import { hearts, setHearts, setSelection } from "@/lib/stores";

import { MenuItem } from "../menu-item";

const uploadHeartJson = async (): Promise<void> => {
	const fileInput = document.createElement("input");
	fileInput.type = "file";
	fileInput.accept = "application/json";

	// oxlint-disable-next-line avoid-new
	const file = await new Promise<File>((resolve, reject) => {
		fileInput.addEventListener("change", (event) => {
			if (!(event.target instanceof HTMLInputElement)) {
				reject(new Error("File input not found"));

				return;
			}

			if (!event.target.files?.[0]) {
				reject(new Error("File not found"));

				return;
			}

			resolve(event.target.files[0]);

			return null;
		});

		fileInput.click();
	});

	const arrayBuffer = await file.arrayBuffer();
	const text = new TextDecoder().decode(arrayBuffer);

	const heartsJsonSchema = v.object({ hearts: v.pipe(v.array(heartSchema), v.minLength(1)) });
	const { success, output, issues } = v.safeParse(heartsJsonSchema, JSON.parse(text));

	if (!success) {
		console.error(issues);
		return;
	}

	const filteredHearts = output.hearts.filter(
		(outputHeart) => !hearts.some((h) => h.id === outputHeart.id),
	);

	setHearts((draft) => {
		draft.push(...filteredHearts);
	});

	setSelection((draft) => {
		draft.heartId = filteredHearts[0]?.id ?? draft.heartId;
	});
};

const UploadHeartsJson: VoidComponent = () => (
	<MenuItem
		type="item"
		title="Indsæt hjerter fra rå fil"
		onClick={() => {
			uploadHeartJson().catch(console.error);
		}}
	/>
);

export { UploadHeartsJson };
