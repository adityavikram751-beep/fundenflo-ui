"use client"
import { usePathname } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ChatWidget } from "@/components/chat-widget"

/** Renders Borrower site chrome everywhere except `/dsa`, where the standalone DSA Web App runs */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isDsaWorkspace = pathname.startsWith("/dsa")

  if (isDsaWorkspace) {
    return <main className="min-h-dvh w-full min-w-0 flex-1 bg-[#f3f6fb]">{children}</main>
  }

  return (
    <>
      <SiteHeader />
      <main className="w-full min-w-0 flex-1">{children}</main>
      <SiteFooter />
      <ChatWidget />
    </>
  )
}
