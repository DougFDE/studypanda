import { motion, useReducedMotion } from 'framer-motion'
import type { PandaState } from '../store'

interface Props {
  state: PandaState
  size?: number
}

// SVG panda built from primitives — swap this file for a sprite sheet later.
// All coordinates are in a 100×120 viewBox.
export default function PandaSprite({ state, size = 100 }: Props) {
  const reduceMotion = useReducedMotion()
  const isHappy = state === 'celebrating'
  const isAnnoyed = state === 'annoyed'

  const floatAnim = reduceMotion
    ? {}
    : state === 'idle'
    ? { y: [0, -6, 0], transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }
    : state === 'celebrating'
    ? { y: [0, -14, 0, -10, 0], transition: { duration: 0.6, repeat: 3, ease: 'easeOut' } }
    : state === 'annoyed'
    ? { x: [-4, 4, -4, 4, 0], transition: { duration: 0.4, repeat: 2 } }
    : {}

  const mouthPath = isHappy
    ? 'M 38 64 Q 50 74 62 64'
    : isAnnoyed
    ? 'M 38 68 Q 50 62 62 68'
    : 'M 40 66 Q 50 72 60 66'

  return (
    <motion.div animate={floatAnim} style={{ width: size, height: (size * 120) / 100 }}>
      <svg
        viewBox="0 0 100 120"
        width={size}
        height={(size * 120) / 100}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ears */}
        <ellipse cx="22" cy="20" rx="14" ry="12" fill="#1a1a1a" />
        <ellipse cx="78" cy="20" rx="14" ry="12" fill="#1a1a1a" />
        <ellipse cx="22" cy="20" rx="7" ry="6" fill="#3a3a3a" />
        <ellipse cx="78" cy="20" rx="7" ry="6" fill="#3a3a3a" />

        {/* Head */}
        <circle cx="50" cy="50" r="36" fill="#fafafa" />

        {/* Eye patches */}
        <ellipse cx="34" cy="44" rx="13" ry="11" fill="#1a1a1a" />
        <ellipse cx="66" cy="44" rx="13" ry="11" fill="#1a1a1a" />

        {/* Whites of eyes */}
        <ellipse cx="34" cy="45" rx="8" ry="7" fill="white" />
        <ellipse cx="66" cy="45" rx="8" ry="7" fill="white" />

        {/* Pupils */}
        <circle cx="34" cy="46" r="4.5" fill="#1a1a1a" />
        <circle cx="66" cy="46" r="4.5" fill="#1a1a1a" />
        <circle cx="36" cy="44" r="1.5" fill="white" />
        <circle cx="68" cy="44" r="1.5" fill="white" />

        {/* Nose */}
        <ellipse cx="50" cy="57" rx="5" ry="3.5" fill="#1a1a1a" />

        {/* Mouth */}
        <path d={mouthPath} stroke="#1a1a1a" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Cheek blush when happy */}
        {isHappy && (
          <>
            <ellipse cx="22" cy="60" rx="8" ry="5" fill="#ffb3c1" opacity="0.6" />
            <ellipse cx="78" cy="60" rx="8" ry="5" fill="#ffb3c1" opacity="0.6" />
          </>
        )}

        {/* Body */}
        <ellipse cx="50" cy="104" rx="26" ry="18" fill="#fafafa" />
        <ellipse cx="50" cy="104" rx="14" ry="10" fill="#f0f0f0" />

        {/* Arms */}
        <ellipse cx="24" cy="88" rx="10" ry="7" fill="#1a1a1a" transform="rotate(-20 24 88)" />
        <ellipse cx="76" cy="88" rx="10" ry="7" fill="#1a1a1a" transform="rotate(20 76 88)" />

        {/* Studying: holds a small card */}
        {state === 'studying' && (
          <g transform="translate(58, 72)">
            <rect x="0" y="0" width="28" height="20" rx="3" fill="white" stroke="#ddd" strokeWidth="1" />
            <line x1="4" y1="6" x2="24" y2="6" stroke="#aaa" strokeWidth="1.5" />
            <line x1="4" y1="10" x2="20" y2="10" stroke="#aaa" strokeWidth="1.5" />
            <line x1="4" y1="14" x2="22" y2="14" stroke="#aaa" strokeWidth="1.5" />
          </g>
        )}

        {/* Annoyed: steam lines */}
        {isAnnoyed && (
          <>
            <path d="M 70 25 Q 75 20 70 15" stroke="#ff6b6b" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M 76 28 Q 82 22 77 16" stroke="#ff6b6b" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        )}
      </svg>
    </motion.div>
  )
}
