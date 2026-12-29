export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    const target = new URL(url.pathname + url.search, "https://bodhvani.duckdns.org");
    const forwarded = new Request(target, request);
    forwarded.headers.delete("origin");
    return fetch(forwarded);
  },
};
