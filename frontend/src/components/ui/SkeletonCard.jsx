const SkeletonCard = () => (
  <div className="glass-card overflow-hidden">
    <div className="h-44 w-full bg-white/10 dark:bg-white/5 relative overflow-hidden">
      <div className="absolute inset-0 animate-shimmer" />
    </div>
    <div className="p-5 space-y-3">
      <div className="h-4 w-3/4 rounded-lg bg-white/10 dark:bg-white/5 overflow-hidden relative">
        <div className="absolute inset-0 animate-shimmer" />
      </div>
      <div className="h-3 w-1/2 rounded-lg bg-white/10 dark:bg-white/5 overflow-hidden relative">
        <div className="absolute inset-0 animate-shimmer" />
      </div>
      <div className="h-3 w-2/3 rounded-lg bg-white/10 dark:bg-white/5 overflow-hidden relative">
        <div className="absolute inset-0 animate-shimmer" />
      </div>
    </div>
  </div>
);

export default SkeletonCard;
