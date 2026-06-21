import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { useHeroStore } from "@/stores/heroStore";
import Navbar from "@/components/Navbar";

export default function HeroDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentHero, fetchHeroDetail } = useHeroStore();

  useEffect(() => {
    if (id) fetchHeroDetail(id);
  }, [id, fetchHeroDetail]);

  if (!currentHero) {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-12 h-12 rounded-full border-2 border-gold/30 border-t-gold
                          animate-spin mx-auto mb-4" />
          <p className="text-slate/50 font-serif tracking-wider">英雄信息加载中</p>
        </motion.div>
      </div>
    );
  }

  const isModern = currentHero.era === "近现代";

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
          {/* Left: Hero image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="flex-shrink-0"
          >
            <div className="relative">
              {/* Glow behind image */}
              <div className={`absolute -inset-4 rounded-3xl blur-2xl opacity-25
                              ${isModern ? 'bg-vermilion/20' : 'bg-gold/20'}`} />

              <div className={`relative w-72 h-72 md:w-80 md:h-80 rounded-2xl overflow-hidden
                              border transition-all duration-500
                              ${isModern
                                ? 'border-vermilion/25 shadow-[0_0_40px_rgba(196,30,58,0.1)]'
                                : 'border-gold/25 shadow-[0_0_40px_rgba(212,168,83,0.1)]'
                              }`}>
                <img
                  src={currentHero.avatar}
                  alt={currentHero.name}
                  className="w-full h-full object-cover"
                />
                {/* Bottom gradient on image */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/60 to-transparent" />
              </div>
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

            <p className="text-gold/50 font-serif text-base mb-5 italic">
              「{currentHero.brief}」
            </p>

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

            {currentHero.timelineEvents.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                className="relative mb-8 last:mb-0 group"
              >
                {/* Timeline node */}
                <div className={`absolute -left-[26px] top-2 w-3 h-3 rounded-full border-2
                                transition-all duration-300
                                ${isModern
                                  ? 'border-vermilion/40 bg-ink group-hover:border-vermilion group-hover:bg-vermilion/20'
                                  : 'border-gold/40 bg-ink group-hover:border-gold group-hover:bg-gold/20'
                                }`} />

                <div className="card-base p-5 ml-2 group-hover:border-gold/15">
                  <span className={`font-serif text-sm font-semibold tracking-wider
                                   ${isModern ? 'text-vermilion-light/80' : 'text-gold/80'}`}>
                    {item.year}
                  </span>
                  <p className="text-paper/65 text-sm mt-2 leading-relaxed font-light">
                    {item.event}
                  </p>
                </div>
              </motion.div>
            ))}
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
