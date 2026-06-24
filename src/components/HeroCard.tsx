import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { Hero } from "@/types";

interface HeroCardProps {
  hero: Hero;
  index: number;
}

export default function HeroCard({ hero, index }: HeroCardProps) {
  const navigate = useNavigate();
  const isModern = hero.era === "近现代";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
      onClick={() => navigate(`/heroes/${hero.id}`)}
      className="group cursor-pointer relative"
    >
      {/* Glow effect behind card */}
      <div className={`absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100
                       transition-opacity duration-700 blur-sm
                       ${isModern
                         ? 'bg-gradient-to-br from-vermilion/15 via-transparent to-vermilion/5'
                         : 'bg-gradient-to-br from-gold/15 via-transparent to-gold/5'
                       }`} />

      <div className="relative card-base p-7 flex flex-col items-center text-center
                      group-hover:-translate-y-2 group-hover:shadow-[0_20px_50px_rgba(92,10,26,0.3)]
                      transition-all duration-500 ease-out overflow-hidden">

        {/* Subtle gradient overlay on hover */}
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
                        ${isModern
                          ? 'bg-gradient-to-b from-vermilion/[0.05] to-transparent'
                          : 'bg-gradient-to-b from-gold/[0.05] to-transparent'
                        }`} />

        {/* Avatar */}
        <div className="relative mb-5">
          <div className={`w-28 h-28 rounded-full overflow-hidden
                          border-2 transition-all duration-500
                          ${isModern
                            ? 'border-vermilion/30 group-hover:border-vermilion/60 group-hover:shadow-[0_0_25px_rgba(196,30,58,0.3)]'
                            : 'border-gold/30 group-hover:border-gold/60 group-hover:shadow-[0_0_25px_rgba(212,168,83,0.3)]'
                          }`}>
            <img
              src={hero.avatar}
              alt={hero.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
          </div>

          {/* Era badge */}
          <span
            className={`absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-medium
                        tracking-wider whitespace-nowrap
                        ${isModern
                          ? "bg-vermilion/15 text-vermilion-light border border-vermilion/25"
                          : "bg-gold/15 text-gold border border-gold/25"
                        }`}
          >
            {hero.era}
          </span>
        </div>

        {/* Name */}
        <h3 className="font-serif text-xl font-bold text-paper mb-1
                       group-hover:text-gold transition-colors duration-300 tracking-wider">
          {hero.name}
        </h3>

        {/* Title */}
        <p className="text-gold/60 text-xs mb-3 tracking-wider font-light">
          {hero.title}
        </p>

        {/* Brief */}
        <p className="text-slate text-sm leading-relaxed line-clamp-2 font-light">
          {hero.brief}
        </p>

        {/* Bottom decorative line */}
        <div className={`mt-5 w-8 h-px transition-all duration-500
                        ${isModern
                          ? 'bg-vermilion/20 group-hover:w-16 group-hover:bg-vermilion/40'
                          : 'bg-gold/20 group-hover:w-16 group-hover:bg-gold/40'
                        }`} />
      </div>
    </motion.div>
  );
}
