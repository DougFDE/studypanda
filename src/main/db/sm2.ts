export interface SM2Card {
  ease_factor: number
  interval: number
  repetitions: number
}

export interface SM2Result extends SM2Card {
  due_date: string
}

// Standard SM-2 algorithm. rating is 0–5 (0 = blackout, 5 = perfect).
export function calculateSM2(card: SM2Card, rating: number): SM2Result {
  let { ease_factor, interval, repetitions } = card

  if (rating < 3) {
    repetitions = 0
    interval = 0
  } else {
    if (repetitions === 0) {
      interval = 1
    } else if (repetitions === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * ease_factor)
    }
    repetitions += 1
  }

  ease_factor = Math.max(
    1.3,
    ease_factor + 0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02)
  )

  const due = new Date()
  due.setDate(due.getDate() + Math.max(interval, 1))
  const due_date = due.toISOString().split('T')[0]

  return { ease_factor, interval, repetitions, due_date }
}
