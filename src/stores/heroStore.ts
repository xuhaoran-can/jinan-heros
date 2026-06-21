import { create } from "zustand";
import { fetchHeroes, fetchHeroDetail } from "@/utils/api";
import type { Hero } from "@/types";

interface HeroState {
  allHeroes: Hero[];
  heroes: Hero[];
  currentHero: Hero | null;
  filterEra: string;
  loading: boolean;
  fetchHeroes: () => Promise<void>;
  fetchHeroDetail: (id: string) => Promise<void>;
  filterByEra: (era: string) => void;
}

export const useHeroStore = create<HeroState>((set, get) => ({
  allHeroes: [],
  heroes: [],
  currentHero: null,
  filterEra: "全部",
  loading: false,

  fetchHeroes: async () => {
    set({ loading: true });
    const heroes = await fetchHeroes();
    set({ allHeroes: heroes, heroes, loading: false });
  },

  fetchHeroDetail: async (id: string) => {
    set({ loading: true });
    const hero = await fetchHeroDetail(id);
    set({ currentHero: hero, loading: false });
  },

  filterByEra: (era: string) => {
    const { allHeroes } = get();
    const filtered = era === "全部" ? allHeroes :
      era === "古代" ? allHeroes.filter(h => h.era !== "近现代") :
      allHeroes.filter(h => h.era === "近现代");
    set({ filterEra: era, heroes: filtered });
  },
}));
