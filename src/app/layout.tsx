import type { Metadata, Viewport } from "next"
import { Inter, Poppins } from "next/font/google"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppShell } from "@/components/app-shell"
import { PwaProvider } from "@/components/pwa-provider"
import { Toaster } from "@/components/toaster"
import { LoginDialog } from "@/components/auth/login-dialog"
import "./globals.css"

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["500", "600", "700", "800"] })

export const viewport: Viewport = {
  themeColor: "#0a192f",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export const metadata: Metadata = {
  title: "FundenFlo | A Clearer Path To Capital",
  description: "AI-powered loan advisory for MSMEs, businesses and individuals — check eligibility, get your FundenFlo Score and compare offers from 50+ banks & NBFCs.",
  applicationName: "FundenFlo",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "FundenFlo",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <TooltipProvider delayDuration={150}>
          <AppShell>{children}</AppShell>
          <PwaProvider />
          <LoginDialog />
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  )
}
