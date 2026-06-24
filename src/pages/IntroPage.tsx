import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";

const bgImages = [
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20Chinese%20city%20gate%20at%20dusk%2C%20misty%20atmosphere%2C%20traditional%20architecture%2C%20ink%20wash%20painting%20style%2C%20dark%20moody&image_size=landscape_16_9",
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20mountain%20landscape%20with%20pavilion%2C%20misty%20clouds%2C%20traditional%20ink%20painting%20aesthetic%2C%20dark%20atmospheric&image_size=landscape_16_9",
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ancient%20battlefield%20with%20red%20flags%2C%20Chinese%20warrior%20silhouette%2C%20dramatic%20sunset%2C%20ink%20wash%20style&image_size=landscape_16_9",
];

const titleChars = "泉城英魂".split("");
const subtitleChars = "穿越时空对话".split("");

const particles = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  delay: `${Math.random() * 10}s`,
  duration: `${8 + Math.random() * 8}s`,
  size: 1 + Math.random() * 3,
  opacity: 0.2 + Math.random() * 0.4,
}));

export default function IntroPage() {
  const navigate = useNavigate();
  const [currentBg, setCurrentBg] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [subCharIndex, setSubCharIndex] = useState(0);
  const [showButton, setShowButton] = useState(false);

  // Parallax state
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  const goToHeroes = useCallback(() => {
    navigate("/heroes");
  }, [navigate]);

  // Mouse parallax effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };

    const updateParallax = () => {
      setParallax((prev) => ({
        x: prev.x + (mouseRef.current.x - prev.x) * 0.08,
        y: prev.y + (mouseRef.current.y - prev.y) * 0.08,
      }));
      rafRef.current = requestAnimationFrame(updateParallax);
    };

    window.addEventListener("mousemove", handleMouseMove);
    rafRef.current = requestAnimationFrame(updateParallax);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Scroll/swipe up gesture to enter
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY < -50) {
        goToHeroes();
      }
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchEnd = (e: TouchEvent) => {
      const touchEndY = e.changedTouches[0].clientY;
      if (touchStartY - touchEndY > 80) {
        goToHeroes();
      }
    };

    window.addEventListener("wheel", handleWheel);
    window.addEventListener("touchstart", handleTouchStart);
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [goToHeroes]);

  // Parallax offsets
  const bgOffset = { x: -parallax.x * 15, y: -parallax.y * 15 };
  const particleOffset = { x: parallax.x * 8, y: parallax.y * 8 };
  const textOffset = { x: parallax.x * 5, y: parallax.y * 5 };

  useEffect(() => {
    bgImages.forEach((url) => {
      const img = new Image();
      img.src = url;
    });

    const timer = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % bgImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (charIndex < titleChars.length) {
      const timer = setTimeout(() => setCharIndex((i) => i + 1), 200);
      return () => clearTimeout(timer);
    } else if (subCharIndex < subtitleChars.length) {
      const timer = setTimeout(() => setSubCharIndex((i) => i + 1), 120);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => setShowButton(true), 600);
      return () => clearTimeout(timer);
    }
  }, [charIndex, subCharIndex]);

  return (
    <div className="fixed inset-0 bg-ink-dark overflow-hidden">
      {/* Background images with Ken Burns effect + parallax */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentBg}
          initial={{ opacity: 0, scale: 1.15 }}
          animate={{ opacity: 1, scale: 1.05 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 3, ease: "easeInOut" }}
          className="absolute inset-0"
          style={{ transform: `translate(${bgOffset.x}px, ${bgOffset.y}px)` }}
        >
          <img
            src={bgImages[currentBg]}
            alt=""
            className="w-full h-full object-cover"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.retried) {
                img.dataset.retried = "1";
                setTimeout(() => { img.src = bgImages[currentBg]; }, 2000);
              }
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Red-tinted overlays for solemn atmosphere */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-dark/70 via-crimson-dark/30 to-ink-dark/90" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-dark/40 via-transparent to-ink-dark/40" />

      {/* Vignette effect */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at center, transparent 40%, rgba(15,5,5,0.7) 100%)'
      }} />

      {/* Particles - golden dust with parallax */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ transform: `translate(${particleOffset.x}px, ${particleOffset.y}px)` }}
      >
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full animate-particle-drift"
            style={{
              left: p.left,
              bottom: "-10px",
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
              background: `radial-gradient(circle, rgba(212,168,83,${p.opacity}) 0%, transparent 70%)`,
              boxShadow: `0 0 ${p.size * 2}px rgba(212,168,83,${p.opacity * 0.5})`,
            }}
          />
        ))}
      </div>

      {/* Decorative red circles */}
      <div className="absolute top-1/4 left-[10%] w-64 h-64 rounded-full opacity-[0.04]"
        style={{ background: 'radial-gradient(circle, rgba(196,30,58,0.4) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 right-[15%] w-96 h-96 rounded-full opacity-[0.03]"
        style={{ background: 'radial-gradient(circle, rgba(212,168,83,0.3) 0%, transparent 70%)' }} />

      {/* Content with parallax */}
      <div
        className="relative z-10 flex flex-col items-center justify-center h-full px-4"
        style={{ transform: `translate(${textOffset.x}px, ${textOffset.y}px)` }}
      >
        {/* Decorative top line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.5, delay: 0.3 }}
          className="w-32 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent mb-10"
        />

        {/* Main title */}
        <div className="font-serif text-5xl md:text-7xl lg:text-8xl font-black tracking-[0.3em] mb-4 min-h-[1.3em]">
          {titleChars.map((char, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
              animate={i < charIndex ? {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
              } : {}}
              transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="inline-block text-paper"
              style={{
                textShadow: "0 0 40px rgba(212,168,83,0.2), 0 0 80px rgba(196,30,58,0.1)",
              }}
            >
              {char}
            </motion.span>
          ))}
        </div>

        {/* Separator */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: charIndex >= titleChars.length ? 1 : 0 }}
          transition={{ duration: 0.8 }}
          className="w-48 h-px bg-gradient-to-r from-transparent via-vermilion/60 to-transparent my-4"
        />

        {/* Subtitle */}
        <div className="font-serif text-xl md:text-2xl lg:text-3xl tracking-[0.5em] mb-6 min-h-[1.5em]">
          {subtitleChars.map((char, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 15 }}
              animate={i < subCharIndex ? {
                opacity: 0.7,
                y: 0,
              } : {}}
              transition={{ duration: 0.5 }}
              className="inline-block text-gold/80"
            >
              {char}
            </motion.span>
          ))}
        </div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: subCharIndex >= subtitleChars.length ? 0.4 : 0 }}
          transition={{ duration: 1.5 }}
          className="text-slate text-sm tracking-[0.4em] mb-14 font-light"
        >
          济南英雄人物纪念 · AI 跨时空对话
        </motion.p>

        {/* Enter button */}
        <AnimatePresence>
          {showButton && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
              onClick={goToHeroes}
              className="btn-primary animate-pulse-glow flex items-center gap-3 text-sm"
            >
              进入纪念堂
              <ChevronRight size={16} className="animate-float-gentle" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom decorative line */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 2, delay: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 w-24 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent"
      />
    </div>
  );
}
