export function SkeletonCard({ className = '' }) {
  return (
    <div className={`card ${className}`}>
      <div className="skeleton h-4 w-1/3 mb-4" />
      <div className="skeleton h-8 w-1/2 mb-2" />
      <div className="skeleton h-3 w-2/3" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4 border-b border-border">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton h-4 w-32" />
      <div className="skeleton h-4 w-20" />
      <div className="skeleton h-6 w-16 rounded-full" />
    </div>
  )
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`skeleton h-3 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  )
}
