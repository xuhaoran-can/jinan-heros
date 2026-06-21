import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame, Map, MessageSquare } from "lucide-react";

const navLinks = [
  { to: "/heroes", label: "英雄谱", icon: Flame },
  { to: "/map", label: "地图志", icon: Map },
  { to: "/tribute", label: "致敬墙", icon: MessageSquare },
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (location.pathname === "/") return null;

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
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

        <div className="flex items-center gap-1">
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
      </div>
    </motion.nav>
  );
}
