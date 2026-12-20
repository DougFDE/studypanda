import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import type { PandaState, RawCard } from '../store'
import PandaSprite from './PandaSprite'
import ChineseCard from './cards/ChineseCard'
import FactCard from './cards/FactCard'
import PhysicalCard from './cards/PhysicalCard'

interface Props {
  pandaState: PandaState
  card: RawCard | null
  onDismiss: (rating?: number) => void
}

const MENU_ITEMS = [
  { type: 'chinese',  label: '🀄 Chinese card' },
  { type: 'fact',     label: '💡 Fun fact' },
  { type: 'physical', label: '💪 Get moving' },
]

const DRAG_THRESHOLD = 6

// Wander bounds, relative to the home position (bottom-right).
// Negative x = leftward, negative y = upward. Small range keeps the panda
// near the menu/card anchor so popups still feel attached.
const WANDER_X_MIN = -110
const WANDER_Y_MIN = -40

export default function PandaWidget({ pandaState, card, onDismiss }: Props) {
  const reduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const [triggering, setTriggering] = useState<string | null>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [facing, setFacing] = useState<1 | -1>(1)
  const lastXRef = useRef(0)

  // Parse card content once per card, not on every render
  const cardContent = useMemo(
    () => (card ? JSON.parse(card.content) : null),
    [card?.id, card?.content]
  )

  // Auto-close the trigger menu after 6s of inactivity
  useEffect(() => {
    if (!menuOpen) return
    const t = setTimeout(() => setMenuOpen(false), 6000)
    return () => clearTimeout(t)
  }, [menuOpen])

  // Pause wandering when something needs the panda's attention or the user
  // is interacting with a popup (menu/card anchors look weird if the panda
  // is way off to the side)
  const wanderPaused =
    reduceMotion ||
    !!card ||
    menuOpen ||
    pandaState !== 'idle'

  // Snap home whenever we pause so menu/card popups anchor to the panda
  useEffect(() => {
    if (wanderPaused) {
      setPos({ x: 0, y: 0 })
      setFacing(1)
      lastXRef.current = 0
    }
  }, [wanderPaused])

  // Wandering loop: pick a random new spot every 3-6 seconds
  useEffect(() => {
    if (wanderPaused) return
    let id: ReturnType<typeof setTimeout>
    const step = (): void => {
      const newX = Math.random() * WANDER_X_MIN
      const newY = Math.random() * WANDER_Y_MIN
      setFacing(newX < lastXRef.current ? -1 : 1)
      lastXRef.current = newX
      setPos({ x: newX, y: newY })
      id = setTimeout(step, 3000 + Math.random() * 3000)
    }
    id = setTimeout(step, 1500)
    return () => clearTimeout(id)
  }, [wanderPaused])

  // Click vs drag — listeners added synchronously so a fast click never misses mouseup
  const handlePandaMouseDown = (e: React.MouseEvent): void => {
    if (e.button !== 0) return
    const startX = e.screenX
    const startY = e.screenY
    let dragged = false
    let winOffset: [number, number] | null = null

    const onMove = async (ev: MouseEvent): Promise<void> => {
      const dx = ev.screenX - startX
      const dy = ev.screenY - startY
      if (!dragged && Math.sqrt(dx * dx + dy * dy) > DRAG_THRESHOLD) {
        dragged = true
        setMenuOpen(false)
        const [winX, winY] = await window.electron.getWindowPosition()
        winOffset = [startX - winX, startY - winY]
      }
      if (dragged && winOffset) {
        window.electron.setWindowPosition(ev.screenX - winOffset[0], ev.screenY - winOffset[1])
      }
    }

    const onUp = (): void => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      if (!dragged) setMenuOpen((prev) => !prev)
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  const handleMenuSelect = async (type: string): Promise<void> => {
    setMenuOpen(false)
    setTriggering(type)
    await window.electron.debugTrigger(type)
    setTriggering(null)
  }

  return (
    <div className="w-full h-full relative pointer-events-none">

      {/* Card popup */}
      <AnimatePresence>
        {card && cardContent && (
          <motion.div
            key="card"
            initial={{ opacity: 0, scale: 0.7, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 30 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="absolute right-0 pointer-events-auto"
            style={{ transformOrigin: 'bottom right', bottom: 140 }}
          >
            <div className="rounded-2xl shadow-2xl border border-gray-100 bg-white"
                 style={{ width: 340, overflow: 'hidden' }}>
              {card.type === 'chinese' && (
                <ChineseCard content={cardContent} onDismiss={onDismiss} />
              )}
              {card.type === 'fact' && (
                <FactCard content={cardContent} onDismiss={onDismiss} />
              )}
              {card.type === 'physical' && (
                <PhysicalCard content={cardContent} onDismiss={onDismiss} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panda + menu anchored to bottom-right home position */}
      <div className="absolute bottom-2 right-2 flex flex-col items-end gap-1" style={{ pointerEvents: 'none' }}>

        {/* Manual trigger menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
              style={{ transformOrigin: 'bottom right', minWidth: 168, pointerEvents: 'auto' }}
            >
              <div className="px-1 py-1">
                {MENU_ITEMS.map(({ type, label }) => (
                  <button
                    key={type}
                    onClick={() => handleMenuSelect(type)}
                    disabled={!!triggering}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors
                      ${triggering === type
                        ? 'bg-gray-100 text-gray-400'
                        : 'text-gray-700 hover:bg-gray-50 active:bg-gray-100'}`}
                  >
                    {triggering === type ? '⏳ loading…' : label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wandering panda. Transform happens here so the menu anchor stays put. */}
        <motion.div
          animate={{ x: pos.x, y: pos.y, scaleX: facing }}
          transition={{
            x: { duration: 2.5, ease: 'easeInOut' },
            y: { duration: 2.5, ease: 'easeInOut' },
            scaleX: { duration: 0.3 },
          }}
          style={{ pointerEvents: 'auto', cursor: 'pointer' }}
          onMouseDown={handlePandaMouseDown}
          title="Click to open menu · Drag to move"
        >
          <PandaSprite state={pandaState} size={108} />
        </motion.div>
      </div>
    </div>
  )
}
