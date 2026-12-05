const endpoint = import.meta.env.PUBLIC_ARCHIVE_API_URL?.replace(/\/$/, "");
let pending: Promise<boolean> | undefined;

export function countPageView(): Promise<boolean> {
  if (!endpoint || typeof document === "undefined") return Promise.resolve(false);
  // Do not count a browser's prerender until it activates the document.
  if ("prerendering" in document && document.prerendering === true) {
    return new Promise(resolve => document.addEventListener("prerenderingchange", () => resolve(countPageView()), { once:true }));
  }
  return pending ??= fetch(`${endpoint}/v1/visit`, {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    signal: AbortSignal.timeout(8000),
  }).then(response => response.ok, () => false);
}
