import { GeistSans } from 'geist/font/sans'
import '@fontsource/jetbrains-mono/400.css'
import './style.css'
import './visualizer.css'
import './advanced-viz.css'
import './prediction.css'
import './insights.css'
import './roadmap.css'
import './revision.css'
import './radar.css'
import './foundations.css'
import './sprint.css'
export const metadata = {
  title: 'Arise Arena — Interactive DSA Training',
  description: 'Build the confidence to solve coding problems independently.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.className}>
      <body>{children}</body>
    </html>
  )
}
