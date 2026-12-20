import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type HanziWriterType from 'hanzi-writer'

interface ChineseContent {
  hanzi: string; pinyin: string; definition: string
  example_zh?: string; example_en?: string; hsk_level: number
}
interface Props { content: ChineseContent; onDismiss: (rating?: number) => void }

const RATINGS = [
  { label: 'Again', value: 0, bg: '#fee2e2', color: '#b91c1c' },
  { label: 'Hard',  value: 2, bg: '#ffedd5', color: '#c2410c' },
  { label: 'Good',  value: 3, bg: '#dcfce7', color: '#15803d' },
  { label: 'Easy',  value: 5, bg: '#dbeafe', color: '#1d4ed8' },
]
const nd = { WebkitAppRegion: 'no-drag' } as React.CSSProperties

export default function ChineseCard({ content, onDismiss }: Props) {
  const writerRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [showStrokes, setShowStrokes] = useState(false)

  useEffect(() => {
    setRevealed(false); setAnimating(false); setShowStrokes(false)
    if (writerRef.current) writerRef.current.innerHTML = ''
  }, [content.hanzi])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [showStrokes])

  const animateStrokes = async () => {
    if (animating) return
    setShowStrokes(true); setAnimating(true)
    try {
      const HanziWriter = (await import('hanzi-writer')).default as typeof HanziWriterType
      const chars = Array.from(content.hanzi)
      const size = chars.length === 1 ? 100 : chars.length === 2 ? 80 : 64
      const makeLoader = (fail: () => void) =>
        (c: string, onLoad: (d: unknown) => void, onError?: (e: unknown) => void) =>
          fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${c}.json`)
            .then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.json() })
            .then(onLoad).catch(e => { if (onError) onError(e); fail() })

      writerRef.current!.innerHTML = ''
      writerRef.current!.style.cssText = 'display:flex;gap:6px;justify-content:center'
      const writers = chars.map(char => {
        const el = document.createElement('div')
        el.style.cssText = `width:${size}px;height:${size}px;flex-shrink:0`
        writerRef.current!.appendChild(el)
        return HanziWriter.create(el, char, {
          width: size, height: size, padding: 6, showOutline: true,
          strokeColor: '#4338ca', outlineColor: '#c7d2fe',
          strokeAnimationSpeed: 1, delayBetweenStrokes: 280,
          charDataLoader: makeLoader(() => setAnimating(false)),
        })
      })
      const next = (i: number) => {
        if (i >= writers.length) { setAnimating(false); return }
        writers[i].animateCharacter({ onComplete: () => next(i + 1) })
      }
      next(0)
    } catch { setAnimating(false) }
  }

  const speak = async () => {
    if (speaking) return; setSpeaking(true)
    try {
      const b64 = await window.electron.speakChinese(content.hanzi)
      const audio = new Audio(`data:audio/mpeg;base64,${b64}`)
      audio.onended = () => setSpeaking(false)
      audio.onerror = () => setSpeaking(false)
      await audio.play()
    } catch { setSpeaking(false) }
  }

  return (
    <div
      ref={scrollRef}
      className="card-scroll bg-white"
      style={{ maxHeight: 500, overflowY: 'auto', overflowAnchor: 'none' }}
    >
      {/* Sticky header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ background: '#4f46e5', position: 'sticky', top: 0, zIndex: 10 }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🀄</span>
          <div>
            <div className="text-white font-bold text-sm leading-none">Mandarin Chinese</div>
            <div className="text-indigo-200 text-[10px] font-medium mt-0.5 uppercase tracking-wider">HSK {content.hsk_level}</div>
          </div>
        </div>
        <button onClick={() => onDismiss()} style={nd}
          className="text-white/50 hover:text-white text-2xl leading-none w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
          ×
        </button>
      </div>

      {/* Character hero */}
      <div className="flex flex-col items-center px-5 pt-6 pb-5"
           style={{ background: 'linear-gradient(160deg,#eef2ff,#f5f3ff 60%,#fff)' }}>
        <div className="leading-none font-extralight text-gray-900 select-none text-center"
             style={{ fontSize: 80, fontFamily: '"Noto Serif SC","STSong",serif' }}>
          {content.hanzi}
        </div>
        <div className="mt-2 text-base font-medium text-indigo-500 tracking-[0.2em]">{content.pinyin}</div>
        <div className="flex gap-2 mt-4" style={nd}>
          <button onMouseDown={(e) => e.preventDefault()} onClick={animateStrokes} disabled={animating}
            className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 disabled:opacity-50 shadow-sm transition-colors">
            {animating ? '✏️ drawing…' : '✏️ Stroke order'}
          </button>
          <button onClick={speak} disabled={speaking}
            className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 disabled:opacity-50 shadow-sm transition-colors">
            {speaking ? '🔊 …' : '🔊 Listen'}
          </button>
        </div>
      </div>

      {/* Strokes */}
      <AnimatePresence>
        {showStrokes && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            transition={{ duration: 0.2 }} style={{ overflow: 'hidden' }}>
            <div className="flex justify-center py-4 bg-indigo-50 border-y border-indigo-100">
              <div ref={writerRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Definition */}
      <div className="px-5 py-4 flex flex-col gap-3">
        {!revealed ? (
          <button onMouseDown={(e) => e.preventDefault()} onClick={() => setRevealed(true)} style={nd}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors">
            Reveal meaning
          </button>
        ) : (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2">
            <p className="text-[15px] font-semibold text-gray-800">{content.definition}</p>
            {content.example_zh && (
              <div className="rounded-xl bg-gray-50 border-l-2 border-indigo-200 px-3 py-2.5">
                <div className="text-sm text-gray-700">{content.example_zh}</div>
                <div className="text-xs text-gray-400 italic mt-0.5">{content.example_en}</div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Ratings */}
      <AnimatePresence>
        {revealed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex gap-1.5 px-5 pb-5" style={nd}>
            {RATINGS.map(r => (
              <button key={r.value} onClick={() => onDismiss(r.value)}
                className="flex-1 py-2 rounded-xl text-xs font-bold hover:opacity-90 active:scale-95 transition-all"
                style={{ background: r.bg, color: r.color }}>{r.label}</button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
