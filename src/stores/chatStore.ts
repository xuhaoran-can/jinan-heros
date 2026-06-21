import { create } from "zustand";
import type { ChatMessage } from "@/types";
import { sendChatMessage } from "@/utils/api";

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  heroId: string | null;
  sendMessage: (heroId: string, content: string) => Promise<void>;
  clearChat: () => void;
  setHeroId: (id: string) => void;
}

const DONE_SIGNAL = "[" + "DONE]";

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  heroId: null,

  setHeroId: (id: string) => {
    set({ heroId: id, messages: [] });
  },

  sendMessage: async (heroId: string, content: string) => {
    const userMsg: ChatMessage = { role: "user", content };
    const currentMessages = get().messages;
    const newMessages = [...currentMessages, userMsg];
    set({ messages: newMessages, isLoading: true });

    const assistantMsg: ChatMessage = { role: "assistant", content: "" };
    set({ messages: [...newMessages, assistantMsg] });

    const reader = await sendChatMessage(heroId, newMessages);

    if (!reader) {
      set((state) => {
        const msgs = [...state.messages];
        const last = msgs[msgs.length - 1];
        if (last.role === "assistant") {
          msgs[msgs.length - 1] = { ...last, content: "连接失败，请检查AI服务配置。" };
        }
        return { messages: msgs, isLoading: false };
      });
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;
          const data = trimmed.slice(6);

          if (data === DONE_SIGNAL) {
            set({ isLoading: false });
            return;
          }

          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "error") {
              set((state) => {
                const msgs = [...state.messages];
                const last = msgs[msgs.length - 1];
                if (last.role === "assistant") {
                  msgs[msgs.length - 1] = { ...last, content: parsed.content };
                }
                return { messages: msgs, isLoading: false };
              });
              return;
            }
            if (parsed.content) {
              set((state) => {
                const msgs = [...state.messages];
                const last = msgs[msgs.length - 1];
                if (last.role === "assistant") {
                  msgs[msgs.length - 1] = { ...last, content: last.content + parsed.content };
                }
                return { messages: msgs };
              });
            }
          } catch {
            // skip invalid JSON
          }
        }
      }
    } catch {
      set((state) => {
        const msgs = [...state.messages];
        const last = msgs[msgs.length - 1];
        if (last.role === "assistant" && !last.content) {
          msgs[msgs.length - 1] = { ...last, content: "对话中断，请稍后再试。" };
        }
        return { messages: msgs, isLoading: false };
      });
    }

    set({ isLoading: false });
  },

  clearChat: () => {
    set({ messages: [], isLoading: false, heroId: null });
  },
}));
