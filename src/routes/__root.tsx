import * as React from 'react'
import { Outlet, createRootRoute } from '@tanstack/react-router'
import { ThemeProvider } from '@/components/theme-provider'
import Footer from '@/components/footer'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <React.Fragment>
     <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Outlet />
     </ThemeProvider>
     <Footer/>
    </React.Fragment>
  )
}
