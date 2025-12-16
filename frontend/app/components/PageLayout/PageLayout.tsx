import type { ReactNode } from 'react'
import Header from '~/components/Header/Header'

interface PageLayoutProps {
  children: ReactNode
  isLoggedIn?: boolean
}

function PageLayout({ isLoggedIn, children }: PageLayoutProps) {
  return (
    <>
      <Header isLoggedIn={isLoggedIn} />
      <main className="mb-16">{children}</main>
    </>
  )
}

export default PageLayout;
