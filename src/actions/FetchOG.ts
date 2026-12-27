"use server";

import fetchRetry from "fetch-retry";
import type { OGMeta } from "@/types/OpenGraph";
import { getOGFast as fetchOGFast } from "./FetchOG-Fast";
import flow from "./Flowpick";

const fetchGate = fetchRetry(global.fetch);

// Age gates limit how often they can be asked, so all cards share one anonymous pass.
const GATE_PASS_MS = 10 * 60 * 1000;
let gatePass: { host: string; cookie: string; expires: number } | null = null;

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

    if (gatePass?.host === bareHost && gatePass.expires > Date.now()) {
      headers = { Cookie: gatePass.cookie };
      return;
    }

    const res = await fetchGate(`https://${bareHost}/age-gate`, {
      method: "POST",
      retries: 4,
      retryOn: [429],
      retryDelay: () => 2000 + Math.random() * 1000,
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

    if (cookieHeader) {
      headers = { Cookie: cookieHeader };
      gatePass = {
        host: bareHost,
        cookie: cookieHeader,
        expires: Date.now() + GATE_PASS_MS,
      };
    }
  });

  console.log(`Fetching ${target} with ${JSON.stringify(headers)}`);
  return getOGFast(target, headers);
}

export default getOG;
