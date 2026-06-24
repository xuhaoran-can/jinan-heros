import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, MessageSquare, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { useHeroStore } from "@/stores/heroStore";
import Navbar from "@/components/Navbar";
import SkeletonLoader from "@/components/SkeletonLoader";

export default function HeroDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentHero, fetchHeroDetail, loading } = useHeroStore();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (id) fetchHeroDetail(id);
  }, [id, fetchHeroDetail]);

  const speakQuote = useCallback((text: string) => {
    if (!window.speechSynthesis) return;

    // 如果正在朗读，停止
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN";
    utterance.rate = 0.85;
    utterance.pitch = 1;

    // 尝试选择中文语音
    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find(v => v.lang.startsWith("zh"));
    if (zhVoice) utterance.voice = zhVoice;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [isSpeaking]);

  // 组件卸载时停止朗读
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!currentHero || loading) {
    return (
      <div className="min-h-screen bg-ink">
        <Navbar />
        <main className="relative max-w-5xl mx-auto px-6 pt-24 pb-36">
          {/* Back button skeleton */}
          <div className="flex items-center gap-2 mb-10">
            <div className="w-4 h-4 rounded bg-crimson-dark/50" />
            <div className="w-24 h-3 rounded bg-crimson-dark/50" />
          </div>
          <SkeletonLoader variant="detail" />
        </main>
      </div>
    );
  }

  const isModern = currentHero.era === "近现代";
  const accentColor = isModern ? "vermilion" : "gold";

  return (
    <div className="min-h-screen bg-ink">
      <Navbar />

      {/* Background decorative gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] opacity-[0.04]"
          style={{ background: `radial-gradient(circle, ${isModern ? 'rgba(196,30,58,0.2)' : 'rgba(212,168,83,0.2)'} 0%, transparent 70%)` }}
        />
      </div>

      <main className="relative max-w-5xl mx-auto px-6 pt-24 pb-36">
        {/* Back button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate("/heroes")}
          className="group flex items-center gap-2 text-slate/50 hover:text-paper/80
                     transition-all duration-300 mb-10"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="text-sm tracking-wider font-light">返回英雄谱</span>
        </motion.button>

        {/* Hero header */}
        <div className="flex flex-col md:flex-row gap-10 mb-16">
          {/* Left: Hero image - clickable to play quote */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="flex-shrink-0"
          >
            <div className="relative group cursor-pointer"
                 onClick={() => speakQuote(currentHero.quote)}
                 title="点击聆听经典语录">
              {/* Glow behind image */}
              <div className={`absolute -inset-4 rounded-3xl blur-2xl opacity-25
                              ${isModern ? 'bg-vermilion/20' : 'bg-gold/20'}`} />

              {/* Speaking pulse ring */}
              {isSpeaking && (
                <div className={`absolute -inset-6 rounded-3xl
                                ${isModern ? 'bg-vermilion/10' : 'bg-gold/10'}
                                animate-ping`} />
              )}

              <div className={`relative w-72 h-72 md:w-80 md:h-80 rounded-2xl overflow-hidden
                              border transition-all duration-500
                              ${isModern
                                ? 'border-vermilion/25 shadow-[0_0_40px_rgba(196,30,58,0.1)]'
                                : 'border-gold/25 shadow-[0_0_40px_rgba(212,168,83,0.1)]'
                              }
                              group-hover:scale-[1.02]`}>
                <img
                  src={currentHero.avatar}
                  alt={currentHero.name}
                  className="w-full h-full object-cover"
                />
                {/* Bottom gradient on image */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/60 to-transparent" />

                {/* Speaker icon overlay */}
                <div className={`absolute bottom-4 right-4 w-10 h-10 rounded-full
                                flex items-center justify-center
                                ${isModern ? 'bg-vermilion/80' : 'bg-gold/80'}
                                transition-all duration-300
                                group-hover:scale-110`}>
                  {isSpeaking ? (
                    <VolumeX size={18} className="text-ink" />
                  ) : (
                    <Volume2 size={18} className="text-ink" />
                  )}
                </div>
              </div>

              {/* Quote hint */}
              <motion.p
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                className={`text-center mt-3 text-xs tracking-wider
                           ${isModern ? 'text-vermilion-light/60' : 'text-gold/60'}`}
              >
                {isSpeaking ? '点击停止朗读' : '点击头像聆听语录'}
              </motion.p>
            </div>
          </motion.div>

          {/* Right: Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="flex-1 pt-2"
          >
            <div className="flex items-center gap-4 mb-5">
              <h1 className="font-serif text-4xl md:text-5xl font-black text-paper tracking-wider">
                {currentHero.name}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-medium tracking-wider
                  ${isModern
                    ? "bg-vermilion/12 text-vermilion-light border border-vermilion/20"
                    : "bg-gold/12 text-gold border border-gold/20"
                  }`}
              >
                {currentHero.era}
              </span>
            </div>

            <p className="text-gold/70 font-serif text-lg mb-2 tracking-wider font-light">
              {currentHero.title}
            </p>

            <div className="w-16 h-px bg-gradient-to-r from-gold/30 to-transparent my-5" />

            {/* Quote card */}
            {currentHero.quote && (
              <div className={`mb-5 p-4 rounded-xl border
                             ${isModern
                               ? 'bg-vermilion/5 border-vermilion/15'
                               : 'bg-gold/5 border-gold/15'
                             }`}>
                <p className={`font-serif text-base italic leading-relaxed
                             ${isModern ? 'text-vermilion-light/80' : 'text-gold/80'}`}>
                  「{currentHero.quote}」
                </p>
              </div>
            )}

            <p className="text-paper/65 leading-[1.9] text-[15px] font-light">
              {currentHero.biography}
            </p>
          </motion.div>
        </div>

        {/* Divider */}
        <div className="divider-gold">
          <span>生平纪事</span>
        </div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="relative pl-10">
            {/* Vertical line */}
            <div className={`absolute left-[14px] top-2 bottom-2 w-px
                            ${isModern
                              ? 'bg-gradient-to-b from-vermilion/40 via-vermilion/15 to-transparent'
                              : 'bg-gradient-to-b from-gold/40 via-gold/15 to-transparent'
                            }`} />

            {currentHero.timelineEvents.map((item, index) => {
              const isExpanded = expandedIndex === index;
              const hasDetail = item.detail && item.detail.trim().length > 0;

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                  className="relative mb-6 last:mb-0"
                >
                  {/* Timeline node */}
                  <div className={`absolute -left-[26px] top-2 w-3 h-3 rounded-full border-2
                                  transition-all duration-300
                                  ${isExpanded
                                    ? (isModern ? 'border-vermilion bg-vermilion/30' : 'border-gold bg-gold/30')
                                    : (isModern ? 'border-vermilion/40 bg-ink' : 'border-gold/40 bg-ink')
                                  }`} />

                  <div
                    className={`card-base p-5 ml-2 cursor-pointer transition-all duration-300
                               ${isExpanded ? 'border-gold/20' : 'hover:border-gold/10'}
                               ${hasDetail ? 'hover:shadow-lg' : ''}`}
                    onClick={() => hasDetail && setExpandedIndex(isExpanded ? null : index)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <span className={`font-serif text-sm font-semibold tracking-wider
                                         ${isModern ? 'text-vermilion-light/80' : 'text-gold/80'}`}>
                          {item.year}
                        </span>
                        <p className="text-paper/70 text-sm mt-1.5 leading-relaxed font-light">
                          {item.event}
                        </p>
                      </div>
                      {hasDetail && (
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                          className={`ml-3 flex-shrink-0 w-6 h-6 rounded-full
                                     flex items-center justify-center
                                     ${isModern ? 'text-vermilion-light/40' : 'text-gold/40'}`}
                        >
                          <ChevronDown size={16} />
                        </motion.div>
                      )}
                    </div>

                    {/* Expandable detail */}
                    <AnimatePresence>
                      {isExpanded && hasDetail && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className={`mt-4 pt-4 border-t
                                         ${isModern ? 'border-vermilion/10' : 'border-gold/10'}`}>
                            <p className="text-paper/55 text-sm leading-[1.9] font-light">
                              {item.detail}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </main>

      {/* Fixed chat button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40"
      >
        <button
          onClick={() => navigate(`/chat/${currentHero.id}`)}
          className="btn-primary animate-pulse-glow flex items-center gap-3"
        >
          <MessageSquare size={16} />
          与{currentHero.name}对话
        </button>
      </motion.div>
    </div>
  );
}
