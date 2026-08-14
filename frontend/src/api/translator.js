import client from "./client";

export function translateText(text, sourceLanguage, targetLanguage) {
  return client
    .post("/translate/", { text, source_language: sourceLanguage, target_language: targetLanguage })
    .then((res) => res.data);
}
