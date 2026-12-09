import type { Heart } from "@julehjerte/api/schemas";

type Status = "published" | "idle" | "errored" | "pending";

interface HeartInfo {
	heartIndex: number;
	heart: Heart;
}

export type { HeartInfo, Status };
