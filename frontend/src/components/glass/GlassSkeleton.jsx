export default function GlassSkeleton({ lines = 3, label = "Loading content", className = "" }) {
  return <div className={`glass-skeleton-card ${className}`.trim()} role="status" aria-label={label} aria-busy="true">
    <span className="glass-skeleton glass-skeleton--title" aria-hidden="true" />
    {Array.from({ length: Math.max(1, lines) }, (_, index) => <span className={`glass-skeleton${index === lines - 1 ? " glass-skeleton--short" : ""}`} key={index} aria-hidden="true" />)}
  </div>;
}
