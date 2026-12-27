"use server";

import type { OGMeta } from "@/types/OpenGraph";
import { getOGFast as fetchOGFast } from "./FetchOG-Fast";
import flow from "./Flowpick";

export async function getOGFast(
  url: string,
  headers?: HeadersInit,
): Promise<OGMeta> {
  return fetchOGFast(url, headers);
}


/**
 * Main OpenGraph fetcher Server Action.
 * Passes the age gate first for URLs that need it, then does a plain HTTP fetch.
 */
export async function getOG(url: string): Promise<OGMeta> {
  const host = new URL(url).hostname;

  let headers: HeadersInit = {};

  // Match on the domain only: other sites' links can contain the same word.
  await flow(host, async () => {
    const res = await fetch(`https://${host}/age-gate`, {
      method: "POST",
    });

    if (!res.headers.get("content-type")?.includes("json")) {
      throw new Error(`Age gate returned ${res.status} without JSON`);
    }

    type AgeGateResponse = {
      blocked: boolean,
      redirect: string,
    }

    const res_json = await res.json<AgeGateResponse>()

    if (res_json.blocked) {
      throw new Error("Age gate blocked this URL");
    }

    const cookies = res.headers.getSetCookie();

    const cookieHeader = cookies
      .map((c) => c.split(";")[0].trim())
      .filter(Boolean)
      .join("; ");

    headers = cookieHeader ? { Cookie: cookieHeader } : {};
  });

  console.log(`Fetching ${url} with ${JSON.stringify(headers)}`);
  return getOGFast(url, headers);
}

export default getOG;
