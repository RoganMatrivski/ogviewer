import getOG from "@/actions/FetchOG";
import type { OGResult } from "@/types/OpenGraph";

async function isImage(url: string) {
	if (/\.(jpeg|jpg|gif|png)$/.test(url)) return true;
	const res = await fetch(url);
	return (await res.blob()).type.startsWith("image/");
}

async function loadPreview(url: string): Promise<OGResult> {
	try {
		const meta = await getOG(url);
		if (meta.title) return { meta };

		if (await isImage(url)) {
			const title = url.split("/").at(-1) || "Image";
			return {
				meta: { title, description: url, image: url, url, video: null },
			};
		}
		return { error: "No Open Graph data found for this URL." };
	} catch (error) {
		return {
			error:
				error instanceof Error && error.message
					? `Error: ${error.message}`
					: "Failed to load preview.",
		};
	}
}

export async function GET(request: Request) {
	const url = new URL(request.url).searchParams.get("url") ?? "";
	return Response.json(await loadPreview(url));
}
