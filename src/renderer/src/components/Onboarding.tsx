import { useState } from 'react'
import { motion } from 'framer-motion'
import PandaSprite from './PandaSprite'

interface Props {
  onComplete: (data: {
    intervals: { chinese: number; fact: number; physical: number }
  }) => void
}

const INTERVAL_OPTIONS = [
  { label: 'Every 15 min', value: 15 * 60 * 1000 },
  { label: 'Every 25 min', value: 25 * 60 * 1000 },
  { label: 'Every 45 min', value: 45 * 60 * 1000 },
  { label: 'Every hour', value: 60 * 60 * 1000 },
]

const PHYSICAL_OPTIONS = [
  { label: 'Every hour', value: 60 * 60 * 1000 },
  { label: 'Every 2 hrs', value: 2 * 60 * 60 * 1000 },
  { label: 'Every 3 hrs', value: 3 * 60 * 60 * 1000 },
  { label: 'Off', value: 0 },
]

export default function Onboarding({ onComplete }: Props) {
  const [chineseInterval, setChineseInterval] = useState(25 * 60 * 1000)
  const [factInterval, setFactInterval] = useState(60 * 60 * 1000)
  const [physicalInterval, setPhysicalInterval] = useState(2 * 60 * 60 * 1000)

  const handleSubmit = () => {
    onComplete({
      intervals: {
        chinese: chineseInterval,
        fact: factInterval,
        physical: physicalInterval,
      },
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="absolute inset-0 flex items-center justify-center pointer-events-auto"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 w-[340px] flex flex-col gap-4"
        style={{ maxHeight: 'calc(100vh - 32px)', overflowY: 'auto' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3">
          <PandaSprite state="celebrating" size={56} />
          <div>
            <h1 className="text-lg font-bold text-gray-900">Hi! I'm your study panda.</h1>
            <p className="text-xs text-gray-500 mt-0.5">I'll bother you into learning. Set your schedule.</p>
          </div>
        </div>

        {/* Chinese interval */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            🀄 Chinese flashcards
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {INTERVAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setChineseInterval(opt.value)}
                className={`py-2 px-3 rounded-xl text-xs font-medium transition-colors ${
                  chineseInterval === opt.value
                    ? 'bg-indigo-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fact interval */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            💡 Fun facts
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {INTERVAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFactInterval(opt.value)}
                className={`py-2 px-3 rounded-xl text-xs font-medium transition-colors ${
                  factInterval === opt.value
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Physical interval */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            💪 Physical reminders
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {PHYSICAL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setPhysicalInterval(opt.value)}
                className={`py-2 px-3 rounded-xl text-xs font-medium transition-colors ${
                  physicalInterval === opt.value
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full py-3 rounded-xl bg-gray-900 text-white font-semibold text-sm hover:bg-gray-700 transition-colors mt-1"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          Let's go 🐼
        </button>
      </div>
    </motion.div>
  )
}
