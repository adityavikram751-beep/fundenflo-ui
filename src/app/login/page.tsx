import { Suspense } from "react"
import Image from "next/image"
import { Lock } from "lucide-react"
import { LoginPageClient } from "@/components/auth/login-page-client"
import { LoginSide } from "@/components/auth/login-side"
import type { UserRole } from "@/lib/store"

export const metadata = { title: "Login | FundenFlo" }

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <section className="ff-hero-bg py-6 sm:py-10 lg:py-14">
      <div className="ff-container">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_rgb(10_25_47/0.12)] lg:grid-cols-[1fr_1fr]">
          {/* Mobile premium brand bar */}
          <div className="ff-navy-grad relative overflow-hidden p-5 text-white lg:hidden">
            <div className="pointer-events-none absolute -top-14 -right-14 size-44 rounded-full bg-gold/15 blur-xl" />
            <div className="relative flex items-center justify-between gap-2">
              <Image src="/brand/logo-white.png" alt="FundenFlo" width={136} height={30} className="h-7 w-[136px]" />
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-gold">
                <Lock className="size-3" /> 256-Bit Encrypted
              </span>
            </div>
            <p className="relative mt-2.5 text-xs text-[#c9d4e3]">Your Ambition. Our Direction. One login for Borrowers & DSA Partners.</p>
          </div>

          <LoginSide className="hidden min-h-[620px] lg:flex" />
          <div className="flex min-w-0 items-center p-4 sm:p-10 lg:p-12">
            <Suspense fallback={<div className="h-96 w-full animate-pulse rounded-xl bg-subtle" />}>
              <NextFromParams searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  )
}

async function NextFromParams({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const sp = await searchParams
  const hasExplicitNext = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//")
  const next = hasExplicitNext ? (sp.next as string) : "/dashboard"
  const defaultRole: UserRole = sp.role === "dsa" || (hasExplicitNext && next.startsWith("/dsa")) ? "dsa" : "borrower"
  return <LoginPageClient next={next} defaultRole={defaultRole} hasExplicitNext={hasExplicitNext} />
}
