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

  let target = url;
  let headers: HeadersInit = {};

  // Match on the domain only: other sites' links can contain the same word.
  await flow(host, async () => {
    // www. redirects to the bare domain, which turns this POST into a GET.
    const bareHost = host.replace(/^www\./, "");
    target = url.replace(host, bareHost);

    const res = await fetch(`https://${bareHost}/age-gate`, {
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

  console.log(`Fetching ${target} with ${JSON.stringify(headers)}`);
  return getOGFast(target, headers);
}

export default getOG;
