import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface PhysicalContent { exercise: string; count: number | null; duration: number | null; instruction: string }
interface Props { content: PhysicalContent; onDismiss: (rating?: number) => void }
const nd = { WebkitAppRegion: 'no-drag' } as React.CSSProperties

export default function PhysicalCard({ content, onDismiss }: Props) {
  const [elapsed, setElapsed] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!started) return
    const id = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [started])

  const target = content.duration ?? (content.count ? content.count * 3 : 30)
  const progress = Math.min(elapsed / target, 1)
  const done = progress >= 1
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div
      className="card-scroll bg-white"
      style={{ maxHeight: 500, overflowY: 'auto', overflowAnchor: 'none' }}
    >
      {/* Sticky header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ background: '#059669', position: 'sticky', top: 0, zIndex: 10 }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">💪</span>
          <div>
            <div className="text-white font-bold text-sm leading-none">Get Moving</div>
            <div className="text-emerald-200 text-[10px] font-medium mt-0.5 uppercase tracking-wider">Break time</div>
          </div>
        </div>
        <button onClick={() => onDismiss()} style={nd}
          className="text-white/50 hover:text-white text-2xl leading-none w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
          ×
        </button>
      </div>

      <div className="flex flex-col items-center text-center px-6 py-6"
           style={{ background: 'linear-gradient(160deg,#f0fdf4,#dcfce7,#fff)' }}>
        <h2 className="text-xl font-bold text-gray-900 mb-1">
          {content.count ? `${content.count}× ` : ''}{content.exercise}
        </h2>
        <p className="text-sm text-gray-500">{content.instruction}</p>
      </div>

      <div className="px-5 pt-4 pb-3 bg-white">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xl font-bold text-gray-800">{fmt(elapsed)}</span>
          <span className="text-xs text-gray-400">goal {fmt(target)}</span>
        </div>
        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <motion.div className="h-full rounded-full"
            style={{ background: done ? '#059669' : '#34d399' }}
            initial={{ width: 0 }} animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }} />
        </div>
      </div>

      <div className="flex gap-2 px-5 pb-5 pt-2 bg-white" style={nd}>
        {!started ? (
          <button onClick={() => setStarted(true)}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-bold hover:bg-emerald-600 transition-colors active:scale-95">
            Start timer
          </button>
        ) : (
          <button onClick={() => onDismiss(3)}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 active:scale-95 transition-all"
            style={{ background: done ? '#d1fae5' : '#f0fdf4', color: done ? '#065f46' : '#15803d' }}>
            {done ? 'Done ✓' : 'Mark done ✓'}
          </button>
        )}
        <button onClick={() => onDismiss()}
          className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-400 text-sm font-medium hover:bg-gray-200 transition-colors">
          Skip
        </button>
      </div>
    </div>
  )
}
