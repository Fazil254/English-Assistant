import client from "./client";

export function checkGrammar(text, signal) {
  return client.post("/grammar/check/", { text }, { signal }).then((res) => res.data);
}
