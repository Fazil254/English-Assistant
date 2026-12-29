import client from "./client";

export function checkSpelling(text, signal) {
  return client.post("/spell/check/", { text }, { signal }).then((res) => res.data);
}

export function ignoreWord(word) {
  return client.post("/spell/ignore/", { word }).then((res) => res.data);
}

export function listIgnoredWords() {
  return client.get("/spell/ignored/").then((res) => res.data);
}

export function removeIgnoredWord(id) {
  return client.delete(`/spell/ignored/${id}/`).then((res) => res.data);
}
