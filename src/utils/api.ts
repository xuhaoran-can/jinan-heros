import type { ChatMessage, Tribute, Hero } from "@/types";

const API_BASE = "/api";

export interface MapLocationItem {
  id: number;
  heroId: string;
  heroName: string;
  heroEra: string;
  heroTitle: string;
  heroAvatar: string;
  name: string;
  latitude: number;
  longitude: number;
  description: string;
}

export async function fetchHeroes(): Promise<Hero[]> {
  try {
    const res = await fetch(`${API_BASE}/heroes`);
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export async function fetchHeroDetail(id: string): Promise<Hero | null> {
  try {
    const res = await fetch(`${API_BASE}/heroes/${id}`);
    const json = await res.json();
    return json.data || null;
  } catch {
    return null;
  }
}

export async function fetchMapLocations(): Promise<MapLocationItem[]> {
  try {
    const res = await fetch(`${API_BASE}/heroes/map/locations`);
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export async function sendChatMessage(
  heroId: string,
  messages: ChatMessage[]
): Promise<ReadableStreamDefaultReader<Uint8Array> | null> {
  try {
    const res = await fetch(`${API_BASE}/chat/${heroId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });
    return res.body?.getReader() || null;
  } catch {
    return null;
  }
}

export async function fetchTributes(page: number = 1): Promise<Tribute[]> {
  try {
    const res = await fetch(`${API_BASE}/tributes?page=${page}&limit=20`);
    const json = await res.json();
    return json.data || [];
  } catch {
    return [];
  }
}

export async function submitTribute(
  nickname: string,
  content: string
): Promise<Tribute | null> {
  try {
    const res = await fetch(`${API_BASE}/tributes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname, content }),
    });
    const json = await res.json();
    return json.data || null;
  } catch {
    return null;
  }
}
