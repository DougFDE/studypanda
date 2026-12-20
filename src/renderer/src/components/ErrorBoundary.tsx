import { Component, ReactNode } from 'react'

interface State { hasError: boolean }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: { componentStack: string }): void {
    console.error('Renderer crashed:', error, info.componentStack)
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="absolute bottom-3 right-3 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs shadow-lg pointer-events-auto">
          Panda crashed. Restart the app.
        </div>
      )
    }
    return this.props.children
  }
}
