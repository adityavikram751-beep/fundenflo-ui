"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BriefcaseBusiness, CircleCheck, LayoutDashboard, LogOut, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LoginForm } from "@/components/auth/login-form"
import { toast } from "@/components/toaster"
import { maskPhone, signOut, switchRole, useAuth } from "@/lib/auth"
import type { UserRole } from "@/lib/store"

export function LoginPageClient({ next, defaultRole = "borrower", hasExplicitNext = false }: { next: string; defaultRole?: UserRole; hasExplicitNext?: boolean }) {
  const router = useRouter()
  const { user, ready } = useAuth()
  const [justLoggedIn, setJustLoggedIn] = useState(false)

  if (!ready) return <div className="h-96 w-full animate-pulse rounded-xl bg-subtle" />

  if (user && !justLoggedIn) {
    const isDsa = user.role === "dsa"
    const primaryHref = isDsa ? (hasExplicitNext && next.startsWith("/dsa") ? next : "/dsa") : (hasExplicitNext && !next.startsWith("/dsa") ? next : "/dashboard")
    const otherRole: UserRole = isDsa ? "borrower" : "dsa"
    const otherHref = isDsa ? "/dashboard" : "/dsa"

    return (
      <div className="w-full text-center">
        <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-success-soft text-success"><CircleCheck className="size-7" /></span>
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#f3f8ff] px-3 py-1 text-xs font-bold text-trust-blue">
          {isDsa ? <><BriefcaseBusiness className="size-3.5" /> DSA / Loan Agent</> : <><UserRound className="size-3.5" /> Loan Borrower</>}
        </div>
        <h2 className="text-2xl font-bold">You&apos;re Logged In</h2>
        <p className="mt-1 text-muted-foreground">{user.name} · <span className="ff-num">{maskPhone(user.phone)}</span></p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-11 rounded-xl bg-gold px-5 font-bold text-navy hover:bg-[#ffc727]">
            <Link href={primaryHref}><LayoutDashboard /> {isDsa ? "Open DSA Agent Portal" : "Continue To Borrower UI"}</Link>
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-xl px-4"
            onClick={() => {
              switchRole(otherRole)
              toast(`Switched to ${otherRole === "dsa" ? "DSA / Loan Agent" : "Loan Borrower"}`)
              router.replace(otherHref)
            }}
          >
            {isDsa ? "Switch To Borrower UI" : "Switch To DSA / Agent UI"}
          </Button>
          <Button variant="ghost" className="h-11 rounded-xl px-4 text-muted-foreground" onClick={() => { signOut(); toast("Logged out") }}><LogOut /> Use Another Number</Button>
        </div>
      </div>
    )
  }

  return (
    <LoginForm
      key={defaultRole}
      defaultRole={defaultRole}
      onDone={(u, isNew) => {
        setJustLoggedIn(true)
        toast(isNew ? `Welcome to FundenFlo, ${u.name.split(" ")[0]}!` : `Welcome back, ${u.name.split(" ")[0]}!`)
        const dest = u.role === "dsa"
          ? (hasExplicitNext && next.startsWith("/dsa") ? next : "/dsa")
          : (hasExplicitNext && !next.startsWith("/dsa") ? next : "/dashboard")
        router.replace(dest)
      }}
    />
  )
}
