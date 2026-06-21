import { motion } from "framer-motion";
import type { ChatMessage, Hero } from "@/types";

interface ChatBubbleProps {
  message: ChatMessage;
  hero?: Hero | null;
}

export default function ChatBubble({ message, hero }: ChatBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {!isUser && hero && (
        <div className="flex-shrink-0 w-9 h-9 rounded-full overflow-hidden border border-gold/25
                        shadow-[0_0_10px_rgba(212,168,83,0.15)]">
          <img
            src={hero.avatar}
            alt={hero.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div
        className={`max-w-[70%] px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-vermilion/15 text-paper/90 rounded-2xl rounded-tr-md border border-vermilion/20"
            : "bg-crimson-dark/60 text-paper/80 rounded-2xl rounded-tl-md border border-gold/[0.08]"
        }`}
      >
        {message.content || (
          <span className="inline-flex items-center gap-1.5 text-slate/60 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gold/40 animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-gold/40 animate-pulse" style={{ animationDelay: "0.3s" }} />
            <span className="w-1.5 h-1.5 rounded-full bg-gold/40 animate-pulse" style={{ animationDelay: "0.6s" }} />
          </span>
        )}
      </div>
    </motion.div>
  );
}
