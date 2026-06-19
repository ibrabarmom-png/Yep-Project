import './globals.css'
import { Providers } from './providers'

export const metadata = {
  title: 'YEP Niger — Youth Empowerment Project',
  description: "Autonomiser les jeunes Nigériens à travers le leadership, l'entrepreneuriat, la santé mentale et le service communautaire. Empowering Niger's Future Leaders.",
  icons: { icon: 'https://customer-assets.emergentagent.com/job_aeec045d-df39-47ae-a9e0-527869aea184/artifacts/57bknvq4_Screenshot%202026-06-19%2015.32.05.png' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}