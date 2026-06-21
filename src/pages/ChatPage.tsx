import { useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { X, Send, Sparkles } from "lucide-react";
import { useChatStore } from "@/stores/chatStore";
import { useHeroStore } from "@/stores/heroStore";
import ChatBubble from "@/components/ChatBubble";

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { messages, isLoading, heroId, setHeroId, sendMessage } = useChatStore();
  const { currentHero, fetchHeroDetail } = useHeroStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (id) {
      fetchHeroDetail(id);
      if (heroId !== id) setHeroId(id);
    }
  }, [id, heroId, setHeroId, fetchHeroDetail]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || isLoading || !id) return;
    sendMessage(id, trimmed);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend((e.target as HTMLInputElement).value);
    }
  };

  return (
    <div className="fixed inset-0 bg-ink-dark z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 py-4 bg-ink-dark/80 backdrop-blur-xl
                      border-b border-gold/[0.08]">
        {currentHero && (
          <div className="relative">
            <div className="w-11 h-11 rounded-full overflow-hidden border border-gold/25
                            shadow-[0_0_15px_rgba(212,168,83,0.15)]">
              <img src={currentHero.avatar} alt={currentHero.name} className="w-full h-full object-cover" />
            </div>
            {/* Online indicator */}
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-vermilion
                            border-2 border-ink-dark" />
          </div>
        )}
        <div className="flex-1">
          <h2 className="font-serif text-paper font-bold tracking-wider">
            {currentHero?.name ?? "英雄"}
          </h2>
          <p className="text-[11px] text-gold/40 tracking-wider">穿越时空，与英雄对话</p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="p-2.5 rounded-xl hover:bg-crimson/20 transition-all duration-300
                     text-slate/40 hover:text-paper/70"
        >
          <X size={18} />
        </button>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {messages.length === 0 && currentHero && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="relative inline-block mb-6">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gold/20
                              shadow-[0_0_30px_rgba(212,168,83,0.1)]">
                <img src={currentHero.avatar} alt={currentHero.name} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-ink-dark border border-gold/20
                              flex items-center justify-center">
                <Sparkles size={14} className="text-gold/60" />
              </div>
            </div>
            <p className="font-serif text-paper text-xl mb-2 tracking-wider">
              与{currentHero.name}的对话
            </p>
            <p className="text-slate/40 text-sm tracking-wider">
              点击下方问题开始对话，或直接输入
            </p>
          </motion.div>
        )}

        {messages.map((msg, i) => (
          <ChatBubble key={i} message={msg} hero={currentHero} />
        ))}

        {isLoading && messages[messages.length - 1]?.role === "user" && (
          <ChatBubble
            message={{ role: "assistant", content: "" }}
            hero={currentHero}
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset questions */}
      {currentHero && messages.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="px-6 py-3 flex gap-2 overflow-x-auto scrollbar-none"
        >
          {currentHero.presetQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="flex-shrink-0 px-5 py-2.5 rounded-full text-sm bg-crimson-dark/50
                         border border-gold/[0.08] text-paper/60
                         hover:border-gold/20 hover:text-gold/80
                         transition-all duration-300 tracking-wider"
            >
              {q}
            </button>
          ))}
        </motion.div>
      )}

      {/* Input area */}
      <div className="px-6 py-5 bg-ink-dark/80 backdrop-blur-xl border-t border-gold/[0.08]">
        <div className="flex gap-3 items-center max-w-3xl mx-auto">
          <input
            ref={inputRef}
            type="text"
            placeholder={isLoading ? "英雄正在思考..." : "输入你的问题..."}
            disabled={isLoading}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-crimson-dark/40 border border-gold/[0.08] rounded-full px-6 py-3.5
                       text-paper text-sm placeholder:text-slate/30
                       focus:outline-none focus:border-gold/25 focus:bg-crimson-dark/60
                       transition-all duration-300
                       disabled:opacity-40"
          />
          <button
            onClick={() => inputRef.current && handleSend(inputRef.current.value)}
            disabled={isLoading}
            className="p-3.5 rounded-full bg-vermilion/80 text-paper
                       hover:bg-vermilion hover:shadow-[0_0_20px_rgba(196,30,58,0.4)]
                       transition-all duration-300
                       disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
