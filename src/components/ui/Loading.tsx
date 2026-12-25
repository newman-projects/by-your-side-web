export default function Loading({ fullScreen = false, label = 'טוען…' }: { fullScreen?: boolean; label?: string }) {
  return (
    <div className={`flex items-center justify-center ${fullScreen ? 'min-h-screen bg-canvas' : 'py-20'}`} role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-muted text-[.9rem]">
        <span className="flex gap-1.5" aria-hidden="true">
          {['#8cb43c', '#f0962e', '#0b5cab'].map((c, i) => (
            <span key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c, animation: `loadBounce .9s ${i * .15}s infinite ease-in-out` }} />
          ))}
        </span>
        {label}
      </div>
      <style>{`@keyframes loadBounce{0%,80%,100%{transform:scale(.6);opacity:.4}40%{transform:scale(1);opacity:1}}@media (prefers-reduced-motion:reduce){[style*="loadBounce"]{animation:none!important}}`}</style>
    </div>
  )
}
