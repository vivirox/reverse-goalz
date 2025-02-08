import { Suspense } from 'react'

import { LoadingSpinner } from './LoadingSpinner'
export const AppShell = ({ children }) => {
  return (
    <div className="app-shell">
      <header className="fixed-header">
        {/* Your header content */}
      </header>
      <Suspense fallback={<LoadingSpinner />}>
        <main>{children}</main>
      </Suspense>
      <footer className="fixed-footer">
        {/* Your footer content */}
      </footer>
    </div>
  )
}
