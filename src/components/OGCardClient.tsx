"use client";

import { useInView } from "motion/react";
import { useRef } from "react";
import useSWRImmutable from "swr/immutable";
import { fetcher } from "@/lib/fetcher";
import type { OGResult } from "@/types/OpenGraph";
import OGCard from "./OGCard";

// Loading a whole page of cards at once trips the rate limits of linked sites.
const MAX_LOADING = 8;
let loading = 0;
const waiting: (() => void)[] = [];

async function loadPreview(key: string) {
	if (loading < MAX_LOADING) loading++;
	else await new Promise<void>((resolve) => waiting.push(resolve));
	try {
		return await fetcher<OGResult>(key);
	} finally {
		// Hand the slot to the next card, or free it.
		const next = waiting.shift();
		if (next) next();
		else loading--;
	}
}

/**
 * Loads each card in its own request: Cloudflare's free plan allows only 50
 * fetches per request, so one request cannot load a whole page of cards.
 */
export default function OGCardClient({ url }: { url: string }) {
	const ref = useRef<HTMLDivElement>(null);
	const nearScreen = useInView(ref, { once: true, margin: "1000px 0px" });
	const { data, error } = useSWRImmutable<OGResult>(
		nearScreen ? `/api/og?url=${encodeURIComponent(url)}` : null,
		loadPreview,
		{ shouldRetryOnError: false },
	);

	return (
		<div ref={ref} className="min-w-0">
			{data && "meta" in data ? (
				<OGCard meta={data.meta} />
			) : data || error ? (
				<OGCard.Error message={data?.error} url={url} />
			) : (
				<OGCard.Loading />
			)}
		</div>
	);
}
