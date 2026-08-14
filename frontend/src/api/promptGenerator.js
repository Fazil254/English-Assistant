import client from "./client";

export function generatePrompt(payload) {
  return client.post("/prompt/generate/", payload).then((res) => res.data);
}

export function improvePrompt(prompt) {
  return client.post("/prompt/improve/", { prompt }).then((res) => res.data);
}
