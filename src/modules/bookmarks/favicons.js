export function getFaviconUrl(pageUrl, runtime = chrome.runtime) {
  const query = new URLSearchParams({ pageUrl, size: "64" });
  return runtime.getURL(`/_favicon/?${query.toString()}`);
}
