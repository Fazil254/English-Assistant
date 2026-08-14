import client from "./client";

export function checkGrammar(text) {
  return client.post("/grammar/check/", { text }).then((res) => res.data);
}
