"use client"
import { useEffect, type ComponentProps } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { BriefcaseBusiness, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { switchRole, useAuth } from "@/lib/auth"
import type { UserRole } from "@/lib/store"
import { toast } from "@/components/toaster"

/** Builds `/login?next=...` for protected eligibility, score, and DSA flows */
export const loginRedirectHref = (target: string, role?: UserRole) =>
  `/login?${role ? `role=${role}&` : ""}next=${encodeURIComponent(target)}`

/** Sends logged-out visitors straight to `/login?next=...` before anything starts */
export function RequireLogin({ children, requiredRole }: { children: React.ReactNode; requiredRole?: UserRole }) {
  const { user, ready } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!ready || user) return
    const search = typeof window !== "undefined" ? window.location.search : ""
    router.replace(loginRedirectHref(`${pathname}${search}`, requiredRole))
  }, [ready, user, pathname, router, requiredRole])

  if (!ready || !user) {
    return (
      <Card className="grid h-[420px] place-items-center text-center">
        <div className="flex flex-col items-center gap-3 px-6">
          <LoaderCircle className="size-7 animate-spin text-trust-blue" />
          <p className="text-sm font-medium text-muted-foreground">Redirecting To Login…</p>
        </div>
      </Card>
    )
  }

  if (requiredRole === "dsa" && user.role !== "dsa") {
    return (
      <Card className="mx-auto my-8 grid max-w-lg place-items-center gap-4 p-8 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-gold-soft text-gold-ink">
          <BriefcaseBusiness className="size-7" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-navy">DSA / Loan Agent Area</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            You are currently signed in as a Loan Borrower ({user.name}). Switch to your DSA / Loan Agent profile to open the Partner Portal.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            className="h-11 rounded-xl bg-gold px-5 font-bold text-navy hover:bg-[#ffc727]"
            onClick={() => {
              switchRole("dsa")
              toast("Switched to DSA / Loan Agent profile")
            }}
          >
            <BriefcaseBusiness /> Switch To DSA / Agent Portal
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-xl px-5">
            <Link href="/dashboard">Back To Borrower Dashboard</Link>
          </Button>
        </div>
      </Card>
    )
  }

  return <>{children}</>
}

/** Routes Check Eligibility / Check Score links straight to `/login?next=...` when signed out */
export function ProtectedLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { user, ready } = useAuth()
  const target = ready && user ? href : loginRedirectHref(href)
  return <Link href={target} {...props} />
}
