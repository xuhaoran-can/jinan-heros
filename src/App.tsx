import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import IntroPage from "@/pages/IntroPage";
import HeroesPage from "@/pages/HeroesPage";
import HeroDetailPage from "@/pages/HeroDetailPage";
import ChatPage from "@/pages/ChatPage";
import MapPage from "@/pages/MapPage";
import TributePage from "@/pages/TributePage";
import MusicPlayer from "@/components/MusicPlayer";

const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3, ease: "easeInOut" },
};

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
    >
      {children}
    </motion.div>
  );
}

function AppContent() {
  const location = useLocation();
  const isChatPage = location.pathname.startsWith("/chat");

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.key}>
          <Route path="/" element={<PageTransition><IntroPage /></PageTransition>} />
          <Route path="/heroes" element={<PageTransition><HeroesPage /></PageTransition>} />
          <Route path="/heroes/:id" element={<PageTransition><HeroDetailPage /></PageTransition>} />
          <Route path="/chat/:id" element={<ChatPage />} />
          <Route path="/map" element={<PageTransition><MapPage /></PageTransition>} />
          <Route path="/tribute" element={<PageTransition><TributePage /></PageTransition>} />
        </Routes>
      </AnimatePresence>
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
