import client from "./client";

export function translateText(text, sourceLanguage, targetLanguage, signal) {
  return client
    .post("/translate/", { text, source_language: sourceLanguage, target_language: targetLanguage }, { signal })
    .then((res) => res.data);
}
