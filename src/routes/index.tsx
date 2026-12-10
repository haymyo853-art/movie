
import Best from '@/components/best'
import Card from '@/components/card'
import CarPage from '@/components/herosection'
import { ThemeProvider } from '@/components/theme-provider'
import TrendingCard from '@/components/TrendingCard'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  return(
  <>
 
  <CarPage/>
  <div className="min-h-screen bg-gradient-to-b from-[#e5e9ef] via-[#eef1f5] to-[#f4f6f9] dark:from-[#090d14] dark:via-[#0b1018] dark:to-[#070a0f]">
<Card/>
<TrendingCard/>
<Best/>

</div>


  </>)
}
