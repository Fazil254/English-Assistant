import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Translator from "./pages/Translator";
import TextChecker from "./pages/TextChecker";
import PromptGenerator from "./pages/PromptGenerator";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/translator" element={<Translator />} />
        <Route path="/checker" element={<TextChecker />} />
        <Route path="/prompt-generator" element={<PromptGenerator />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
}
