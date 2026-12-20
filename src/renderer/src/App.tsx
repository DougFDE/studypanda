import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useAppStore } from './store'
import PandaWidget from './components/PandaWidget'
import Onboarding from './components/Onboarding'
import { ErrorBoundary } from './components/ErrorBoundary'

export default function App() {
  const { isOnboarded, currentCard, pandaState, setIsOnboarded, setCurrentCard, setPandaState } =
    useAppStore()

  useEffect(() => {
    window.electron.isOnboardingComplete().then(setIsOnboarded)

    const cleanup = window.electron.onShowCard((card) => {
      setCurrentCard(card)
      setPandaState('studying')
    })
    return cleanup
  }, [])

  const handleOnboardingDone = async (
    data: Parameters<typeof window.electron.completeOnboarding>[0]
  ): Promise<void> => {
    await window.electron.completeOnboarding(data)
    setIsOnboarded(true)
    setPandaState('celebrating')
    setTimeout(() => setPandaState('idle'), 3000)
  }

  const handleDismiss = async (rating?: number): Promise<void> => {
    if (currentCard && rating !== undefined) {
      await window.electron.submitReview(currentCard.id, rating)
      setPandaState(rating >= 3 ? 'celebrating' : 'idle')
    } else {
      setPandaState('annoyed')
    }
    setCurrentCard(null)
    setTimeout(() => setPandaState('idle'), 2500)
  }

  return (
    <ErrorBoundary>
      <div className="w-full h-full relative">
        <AnimatePresence>
          {!isOnboarded ? (
            <Onboarding key="onboarding" onComplete={handleOnboardingDone} />
          ) : (
            <PandaWidget
              key="widget"
              pandaState={pandaState}
              card={currentCard}
              onDismiss={handleDismiss}
            />
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  )
}
