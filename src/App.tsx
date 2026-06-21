import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import IntroPage from "@/pages/IntroPage";
import HeroesPage from "@/pages/HeroesPage";
import HeroDetailPage from "@/pages/HeroDetailPage";
import ChatPage from "@/pages/ChatPage";
import MapPage from "@/pages/MapPage";
import TributePage from "@/pages/TributePage";
import MusicPlayer from "@/components/MusicPlayer";

function AppContent() {
  const location = useLocation();
  const isChatPage = location.pathname.startsWith("/chat");

  return (
    <>
      <Routes>
        <Route path="/" element={<IntroPage />} />
        <Route path="/heroes" element={<HeroesPage />} />
        <Route path="/heroes/:id" element={<HeroDetailPage />} />
        <Route path="/chat/:id" element={<ChatPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/tribute" element={<TributePage />} />
      </Routes>
      {!isChatPage && <MusicPlayer />}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
