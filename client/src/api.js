/*
 * Bündelt die HTTP-Anfragen des Frontends an /api und wandelt JavaScript-Daten beim
 * Senden in JSON um. Bei Netzwerk- oder Serverfehlern liefert sie verständliche
 * Fehlermeldungen an die aufrufenden Komponenten.
 */

export async function request(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(
      "Der Server ist nicht erreichbar. Starte die App mit npm run dev und versuche es erneut.",
    );
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(
      data?.error || "Die Anfrage konnte nicht verarbeitet werden.",
    );
    error.fields = data?.fields;
    throw error;
  }
  return data;
}
