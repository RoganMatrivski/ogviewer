export interface OGMeta {
	title: string | null | undefined;
	description: string | null | undefined;
	image: string | null | undefined;
	url: string | null | undefined;
	video: string | null | undefined;
}

export type OGResult = { meta: OGMeta } | { error: string };
