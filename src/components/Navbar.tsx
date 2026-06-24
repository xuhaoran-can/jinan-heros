import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Map, MessageSquare } from "lucide-react";

const navLinks = [
  { to: "/heroes", label: "英雄谱", icon: Flame },
  { to: "/map", label: "地图志", icon: Map },
  { to: "/tribute", label: "致敬墙", icon: MessageSquare },
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 20);

      // Smart hide: always show at top
      if (currentScrollY < 20) {
        setHidden(false);
      } else if (currentScrollY > lastScrollY.current + 10) {
        // Scrolling down past threshold → hide
        setHidden(true);
      } else if (currentScrollY < lastScrollY.current - 10) {
        // Scrolling up past threshold → show
        setHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  if (location.pathname === "/") return null;

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: hidden && !menuOpen ? "-100%" : 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
          scrolled
            ? "bg-ink-dark/95 backdrop-blur-xl shadow-[0_4px_30px_rgba(92,10,26,0.3)] border-b border-gold/[0.08]"
            : "bg-ink-dark/60 backdrop-blur-md"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to="/heroes"
            className="group flex items-center gap-3"
          >
            {/* Logo seal */}
            <div className="w-8 h-8 rounded-full border border-vermilion/60 flex items-center justify-center
                            group-hover:border-vermilion group-hover:shadow-[0_0_12px_rgba(196,30,58,0.4)]
                            transition-all duration-300">
              <span className="text-vermilion font-serif text-xs font-bold">魂</span>
            </div>
            <span className="font-serif text-lg font-bold text-gradient-gold tracking-[0.2em]">
              泉城英魂
            </span>
          </Link>

          {/* Desktop nav items */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                             transition-all duration-300 ${
                    active
                      ? "text-gold"
                      : "text-paper/50 hover:text-paper/80"
                  }`}
                >
                  <Icon size={15} strokeWidth={active ? 2.5 : 1.5} />
                  <span className="tracking-wider">{label}</span>
                  {active && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 bg-crimson/20 rounded-lg border border-gold/15"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden relative w-8 h-8 flex flex-col items-center justify-center gap-[5px]"
            aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
          >
            <span
              className="block w-5 h-[2px] bg-paper/80 rounded-full origin-center transition-all duration-300"
              style={{
                transform: menuOpen
                  ? "translateY(7px) rotate(45deg)"
                  : "none",
              }}
            />
            <span
              className="block w-5 h-[2px] bg-paper/80 rounded-full transition-all duration-300"
              style={{
                opacity: menuOpen ? 0 : 1,
                transform: menuOpen ? "scaleX(0)" : "none",
              }}
            />
            <span
              className="block w-5 h-[2px] bg-paper/80 rounded-full origin-center transition-all duration-300"
              style={{
                transform: menuOpen
                  ? "translateY(-7px) rotate(-45deg)"
                  : "none",
              }}
            />
          </button>
        </div>
      </motion.nav>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-ink-dark/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col items-center justify-center h-full gap-8">
              {navLinks.map(({ to, label, icon: Icon }, index) => {
                const active = location.pathname.startsWith(to);
                return (
                  <motion.div
                    key={to}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1, duration: 0.3 }}
                  >
                    <Link
                      to={to}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-3 text-2xl font-serif font-bold tracking-wider transition-colors duration-300 ${
                        active ? "text-gold" : "text-paper/60 hover:text-paper/90"
                      }`}
                    >
                      <Icon size={24} strokeWidth={active ? 2.5 : 1.5} />
                      <span>{label}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
