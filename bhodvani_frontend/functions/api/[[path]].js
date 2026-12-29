export async function onRequest({ request }) {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, "https://bodhvani.duckdns.org");
  const forwarded = new Request(target, request);
  forwarded.headers.delete("origin");
  return fetch(forwarded);
}