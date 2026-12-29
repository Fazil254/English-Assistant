import client from "./client";

export function generatePrompt(payload, signal) {
  return client.post("/prompt/generate/", payload, { signal }).then((res) => res.data);
}

export function improvePrompt(prompt, signal) {
  return client.post("/prompt/improve/", { prompt }, { signal }).then((res) => res.data);
}
