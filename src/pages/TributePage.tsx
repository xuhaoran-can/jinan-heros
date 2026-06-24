import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Heart, Feather, Check } from "lucide-react";
import { fetchTributes, submitTribute } from "@/utils/api";
import type { Tribute } from "@/types";
import Navbar from "@/components/Navbar";

const cardAccents = [
  { border: "border-gold/15", accent: "text-gold/70", dot: "bg-gold/30" },
  { border: "border-vermilion/15", accent: "text-vermilion-light/70", dot: "bg-vermilion/30" },
  { border: "border-crimson/20", accent: "text-crimson-light/70", dot: "bg-crimson/30" },
];

const MAX_CONTENT_LENGTH = 500;

export default function TributePage() {
  const [tributes, setTributes] = useState<Tribute[]>([]);
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [newlyAddedId, setNewlyAddedId] = useState<number | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchTributes(1).then((data) => {
      if (data.length > 0) setTributes(data);
    });
  }, []);

  const triggerToast = () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setShowToast(true);
    toastTimerRef.current = setTimeout(() => setShowToast(false), 2000);
  };

  const handleSubmit = async () => {
    if (!nickname.trim() || !content.trim()) return;
    setSubmitting(true);

    const result = await submitTribute(nickname.trim(), content.trim());
    let newId: number;
    if (result) {
      setTributes((prev) => [result, ...prev]);
      newId = result.id;
    } else {
      newId = Date.now();
      const newTribute: Tribute = {
        id: newId,
        nickname: nickname.trim(),
        content: content.trim(),
        createdAt: new Date().toISOString().split("T")[0],
      };
      setTributes((prev) => [newTribute, ...prev]);
    }

    setNewlyAddedId(newId);
    setNickname("");
    setContent("");
    setSubmitting(false);
    triggerToast();

    // Remove shimmer after 3 seconds
    setTimeout(() => setNewlyAddedId(null), 3000);
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString("zh-CN");
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen bg-ink cloud-pattern">
      <Navbar />

      <main className="max-w-5xl mx-auto px-6 pt-28 pb-36">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-serif text-4xl md:text-5xl font-black text-gradient-gold mb-4 tracking-[0.15em]">
            致敬墙
          </h1>
          <div className="w-20 h-px bg-gradient-to-r from-transparent via-vermilion/50 to-transparent mx-auto mb-4" />
          <p className="text-slate text-sm tracking-[0.3em] font-light">
            以文字铭记，以敬意传承
          </p>
        </motion.div>

        {/* Masonry grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {tributes.map((tribute, index) => {
            const accent = cardAccents[index % cardAccents.length];
            const isNew = tribute.id === newlyAddedId;
            return (
              <motion.div
                key={tribute.id}
                initial={isNew ? { opacity: 0, y: 80, scale: 0.85 } : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={isNew
                  ? { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }
                  : { duration: 0.5, delay: index * 0.04 }
                }
                className={`break-inside-avoid card-base paper-texture p-6 ${accent.border}
                            hover:border-gold/20 group relative overflow-hidden`}
              >
                {/* Shimmer effect for newly added card */}
                {isNew && (
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: "200%" }}
                    transition={{ duration: 1.5, ease: "easeInOut", repeat: 2 }}
                    className="absolute inset-0 z-10 pointer-events-none"
                    style={{
                      background: "linear-gradient(90deg, transparent 0%, rgba(212,168,83,0.08) 40%, rgba(212,168,83,0.15) 50%, rgba(212,168,83,0.08) 60%, transparent 100%)",
                    }}
                  />
                )}

                {/* Quote mark */}
                <div className={`text-3xl font-serif ${accent.accent} opacity-30 leading-none mb-2
                                group-hover:opacity-50 transition-opacity duration-300`}>
                  "
                </div>

                <p className="text-paper/75 text-sm leading-[1.8] mb-5 font-light">
                  {tribute.content}
                </p>

                <div className="flex items-center justify-between text-xs">
                  <span className={`flex items-center gap-1.5 ${accent.accent}`}>
                    <Heart size={11} className="group-hover:scale-110 transition-transform duration-300" />
                    <span className="tracking-wider">{tribute.nickname}</span>
                  </span>
                  <span className="text-slate/30 tracking-wider">{formatDate(tribute.createdAt)}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {tributes.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <Feather size={40} className="mx-auto text-gold/20 mb-4" />
            <p className="text-slate/30 font-serif tracking-wider">写下第一条致敬吧</p>
          </motion.div>
        )}
      </main>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50
                       bg-crimson-dark/90 backdrop-blur-xl border border-gold/20
                       rounded-2xl px-6 py-3 flex items-center gap-2.5
                       shadow-[0_0_30px_rgba(212,168,83,0.15)]"
          >
            <div className="w-6 h-6 rounded-full bg-gold/20 flex items-center justify-center">
              <Check size={13} className="text-gold" />
            </div>
            <span className="text-paper/90 text-sm font-serif tracking-wider">致敬已送出</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed input area */}
      <div className="fixed bottom-0 left-0 right-0 bg-ink-dark/95 backdrop-blur-xl
                      border-t border-gold/[0.08] z-40">
        <div className="max-w-5xl mx-auto px-6 py-5">
          <div className="flex gap-3 items-end">
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="昵称"
              maxLength={20}
              className="w-32 bg-crimson-dark/40 border border-gold/[0.08] rounded-xl px-4 py-3
                         text-paper text-sm placeholder:text-slate/25
                         focus:outline-none focus:border-gold/20 transition-all duration-300"
            />
            <div className="flex-1 relative">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value.slice(0, MAX_CONTENT_LENGTH))}
                placeholder="写下你的致敬..."
                rows={3}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                className="w-full bg-crimson-dark/40 border border-gold/[0.08] rounded-xl px-5 py-3
                           text-paper text-sm placeholder:text-slate/25 resize-none
                           focus:outline-none focus:border-gold/20 transition-all duration-300"
              />
              <span className={`absolute bottom-2 right-3 text-[11px] tracking-wider
                               ${content.length > MAX_CONTENT_LENGTH * 0.9 ? 'text-vermilion-light/60' : 'text-slate/25'}`}>
                {content.length}/{MAX_CONTENT_LENGTH}
              </span>
            </div>
            <button
              onClick={handleSubmit}
              disabled={submitting || !nickname.trim() || !content.trim()}
              className="p-3.5 rounded-xl bg-vermilion/80 text-paper
                         hover:bg-vermilion hover:shadow-[0_0_20px_rgba(196,30,58,0.4)]
                         transition-all duration-300
                         disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
