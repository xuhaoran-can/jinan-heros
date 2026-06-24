import { motion } from "framer-motion";
import type { ChatMessage, Hero } from "@/types";

interface ChatBubbleProps {
  message: ChatMessage;
  hero?: Hero | null;
}

/**
 * 轻量 Markdown 渲染：处理加粗、斜体、行内代码等
 */
function renderMarkdown(text: string): string {
  return text
    // 加粗 **text** 或 __text__
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    // 斜体 *text* 或 _text_（避免与加粗冲突，只匹配单个）
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>')
    .replace(/(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g, '<em>$1</em>')
    // 行内代码 `code`
    .replace(/`(.+?)`/g, '<code class="px-1.5 py-0.5 mx-0.5 rounded bg-gold/10 text-gold/80 text-xs font-mono">$1</code>')
    // 换行
    .replace(/\n/g, '<br/>');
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
        {message.content ? (
          <span
            dangerouslySetInnerHTML={{
              __html: isUser ? message.content : renderMarkdown(message.content)
            }}
          />
        ) : (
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
