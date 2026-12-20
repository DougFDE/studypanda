const THEMES: Record<string, { header: string; bg: string; badge: string; text: string; emoji: string }> = {
  Science:  { header: '#2563eb', bg: 'linear-gradient(160deg,#eff6ff,#f0f9ff,#fff)', badge: '#dbeafe', text: '#1d4ed8', emoji: '🔬' },
  History:  { header: '#b45309', bg: 'linear-gradient(160deg,#fffbeb,#fef9c3,#fff)', badge: '#fef3c7', text: '#b45309', emoji: '🏛️' },
  Biology:  { header: '#15803d', bg: 'linear-gradient(160deg,#f0fdf4,#dcfce7,#fff)', badge: '#dcfce7', text: '#15803d', emoji: '🧬' },
  Math:     { header: '#7c3aed', bg: 'linear-gradient(160deg,#faf5ff,#f3e8ff,#fff)', badge: '#f3e8ff', text: '#7e22ce', emoji: '📐' },
  Language: { header: '#be185d', bg: 'linear-gradient(160deg,#fdf2f8,#fce7f3,#fff)', badge: '#fce7f3', text: '#be185d', emoji: '📖' },
  Space:    { header: '#4338ca', bg: 'linear-gradient(160deg,#eef2ff,#e0e7ff,#fff)', badge: '#e0e7ff', text: '#4338ca', emoji: '🌌' },
}
const DEFAULT = { header: '#4b5563', bg: 'linear-gradient(160deg,#f9fafb,#f3f4f6,#fff)', badge: '#f3f4f6', text: '#374151', emoji: '💡' }

interface FactContent { title: string; body: string; category: string }
interface Props { content: FactContent; onDismiss: (rating?: number) => void }
const nd = { WebkitAppRegion: 'no-drag' } as React.CSSProperties

export default function FactCard({ content, onDismiss }: Props) {
  const t = THEMES[content.category] ?? DEFAULT

  return (
    <div
      className="card-scroll bg-white"
      style={{ maxHeight: 500, overflowY: 'auto', overflowAnchor: 'none' }}
    >
      {/* Sticky header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ background: t.header, position: 'sticky', top: 0, zIndex: 10 }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{t.emoji}</span>
          <div>
            <div className="text-white font-bold text-sm leading-none">Fun Fact</div>
            <div className="text-white/60 text-[10px] font-medium mt-0.5 uppercase tracking-wider">{content.category}</div>
          </div>
        </div>
        <button onClick={() => onDismiss()} style={nd}
          className="text-white/50 hover:text-white text-2xl leading-none w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
          ×
        </button>
      </div>

      <div className="flex flex-col items-center text-center px-6 py-6" style={{ background: t.bg }}>
        <h2 className="text-[17px] font-bold text-gray-900 leading-snug mb-3">{content.title}</h2>
        <p className="text-sm text-gray-500 leading-relaxed">{content.body}</p>
      </div>
      <div className="px-5 py-4 bg-white">
        <button onClick={() => onDismiss(3)}
          className="w-full py-2.5 rounded-xl text-sm font-bold hover:opacity-90 active:scale-95 transition-all"
          style={{ background: t.badge, color: t.text, ...nd }}>
          Got it 👍
        </button>
      </div>
    </div>
  )
}
