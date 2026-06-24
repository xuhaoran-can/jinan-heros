import { motion } from "framer-motion";

type SkeletonVariant = "card" | "text" | "avatar" | "detail";

interface SkeletonProps {
  variant?: SkeletonVariant;
  className?: string;
  count?: number;
}

function SkeletonBar({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-md ${className}`}>
      <div className="absolute inset-0 bg-crimson-dark/50" />
      <div
        className="absolute inset-0 animate-shimmer"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(212,168,83,0.06) 40%, rgba(212,168,83,0.12) 50%, rgba(212,168,83,0.06) 60%, transparent 100%)",
          backgroundSize: "200% auto",
        }}
      />
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="card-base p-7 flex flex-col items-center text-center">
      {/* Avatar circle */}
      <SkeletonBar className="w-28 h-28 rounded-full mb-5" />
      {/* Name */}
      <SkeletonBar className="w-20 h-5 mb-2" />
      {/* Title */}
      <SkeletonBar className="w-16 h-3 mb-3" />
      {/* Brief - two lines */}
      <SkeletonBar className="w-full h-3 mb-1.5" />
      <SkeletonBar className="w-4/5 h-3 mb-4" />
      {/* Decorative line */}
      <SkeletonBar className="w-8 h-px mt-1" />
    </div>
  );
}

function SkeletonText({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonBar
          key={i}
          className={`h-3.5 ${i === count - 1 ? "w-3/5" : "w-full"}`}
        />
      ))}
    </div>
  );
}

function SkeletonAvatar({ size = "lg" }: { size?: "sm" | "md" | "lg" }) {
  const sizeMap = { sm: "w-10 h-10", md: "w-16 h-16", lg: "w-28 h-28" };
  return <SkeletonBar className={`${sizeMap[size]} rounded-full`} />;
}

function SkeletonDetail() {
  return (
    <div className="flex flex-col md:flex-row gap-10">
      {/* Left: large square avatar area */}
      <div className="flex-shrink-0">
        <SkeletonBar className="w-72 h-72 md:w-80 md:h-80 rounded-2xl" />
      </div>
      {/* Right: title + subtitle + paragraph lines */}
      <div className="flex-1 pt-2 space-y-5">
        {/* Name line */}
        <SkeletonBar className="w-40 h-8" />
        {/* Era badge */}
        <SkeletonBar className="w-16 h-5 rounded-full" />
        {/* Title */}
        <SkeletonBar className="w-32 h-5" />
        {/* Divider */}
        <div className="w-16 h-px bg-crimson-dark/50" />
        {/* Quote card */}
        <div className="p-4 rounded-xl border border-gold/10 bg-gold/[0.03]">
          <SkeletonBar className="w-full h-4 mb-2" />
          <SkeletonBar className="w-3/4 h-4" />
        </div>
        {/* Biography paragraphs */}
        <div className="space-y-2.5">
          <SkeletonBar className="w-full h-3.5" />
          <SkeletonBar className="w-full h-3.5" />
          <SkeletonBar className="w-5/6 h-3.5" />
          <SkeletonBar className="w-4/5 h-3.5" />
          <SkeletonBar className="w-2/3 h-3.5" />
        </div>
      </div>
    </div>
  );
}

export default function SkeletonLoader({ variant = "text", className = "", count }: SkeletonProps) {
  const variantMap: Record<SkeletonVariant, () => React.ReactNode> = {
    card: () => (
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
        {Array.from({ length: count ?? 4 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <SkeletonCard />
          </motion.div>
        ))}
      </div>
    ),
    text: () => (
      <div className={className}>
        <SkeletonText count={count ?? 3} />
      </div>
    ),
    avatar: () => (
      <div className={className}>
        <SkeletonAvatar />
      </div>
    ),
    detail: () => (
      <div className={className}>
        <SkeletonDetail />
      </div>
    ),
  };

  return <>{variantMap[variant]()}</>;
}
