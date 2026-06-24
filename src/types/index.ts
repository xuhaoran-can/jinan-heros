export interface Hero {
  id: string;
  name: string;
  era: string;
  title: string;
  brief: string;
  avatar: string;
  biography: string;
  systemPrompt: string;
  quote: string;
  timelineEvents: TimelineEvent[];
  mapLocations: MapLocation[];
  presetQuestions: string[];
}

export interface TimelineEvent {
  year: string;
  event: string;
  detail: string;
}

export interface MapLocation {
  name: string;
  latitude: number;
  longitude: number;
  description: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface Tribute {
  id: number;
  nickname: string;
  content: string;
  createdAt: string;
}
