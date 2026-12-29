import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Translator from "./pages/Translator";
import TextChecker from "./pages/TextChecker";
import PromptGenerator from "./pages/PromptGenerator";
import Settings from "./pages/Settings";
import UiKit from "./pages/UiKit";
import { AppearanceProvider } from "./context/AppearanceContext";
import { SoundProvider } from "./context/SoundContext";

export default function App() {
  return (
    <AppearanceProvider>
      <SoundProvider><Routes>
        <Route path="/" element={<Home />} />
        <Route path="/ui-kit" element={<Layout><UiKit /></Layout>} />
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/translator" element={<Layout><Translator /></Layout>} />
        <Route path="/checker" element={<Layout><TextChecker /></Layout>} />
        <Route path="/prompt-generator" element={<Layout><PromptGenerator /></Layout>} />
        <Route path="/settings" element={<Layout><Settings /></Layout>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes></SoundProvider>
    </AppearanceProvider>
  );
}
