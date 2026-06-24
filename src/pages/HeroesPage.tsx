import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useHeroStore } from "@/stores/heroStore";
import Navbar from "@/components/Navbar";
import HeroCard from "@/components/HeroCard";
import SkeletonLoader from "@/components/SkeletonLoader";

const eraFilters: string[] = ["全部", "古代", "近现代"];

export default function HeroesPage() {
  const { heroes, filterEra, filterByEra, fetchHeroes, loading } = useHeroStore();

  useEffect(() => {
    fetchHeroes();
  }, [fetchHeroes]);

  return (
    <div className="min-h-screen bg-ink cloud-pattern">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 pt-28 pb-16">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-serif text-4xl md:text-5xl font-black text-gradient-gold mb-4 tracking-[0.15em]">
            英雄谱
          </h1>
          <div className="w-20 h-px bg-gradient-to-r from-transparent via-vermilion/50 to-transparent mx-auto mb-4" />
          <p className="text-slate text-sm tracking-[0.3em] font-light">
            千古风流人物，泉城英魂永存
          </p>
        </motion.div>

        {/* Era filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex justify-center gap-2 mb-12"
        >
          {eraFilters.map((era) => (
            <button
              key={era}
              onClick={() => filterByEra(era)}
              className={`relative px-6 py-2 rounded-full text-sm font-medium tracking-wider
                         transition-all duration-400 ${
                filterEra === era
                  ? "text-paper"
                  : "text-slate/60 hover:text-paper/70"
              }`}
            >
              {filterEra === era && (
                <motion.div
                  layoutId="era-filter"
                  className="absolute inset-0 bg-crimson/40 border border-gold/20 rounded-full"
                  transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                />
              )}
              <span className="relative z-10">{era}</span>
            </button>
          ))}
        </motion.div>

        {/* Heroes grid */}
        {loading ? (
          <SkeletonLoader variant="card" count={6} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {heroes.map((hero, index) => (
                <HeroCard key={hero.id} hero={hero} index={index} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {heroes.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <p className="text-slate/40 font-serif text-lg">暂无该时代的英雄数据</p>
          </motion.div>
        )}
      </main>
    </div>
  );
}
