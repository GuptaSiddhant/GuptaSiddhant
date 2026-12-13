/**
 * `/404` is not a page: it answers 404 so it renders the root error boundary
 * (full shell, `<title>`, `<h1>`) with the right HTTP status.
 */
export function loader(): never {
  throw new Response("Not Found", { status: 404, statusText: "Not Found" });
}

export default function Error404(): null {
  return null;
}
