"use client"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { ArrowRight, BriefcaseBusiness, Calculator, ChevronDown, FileText, Gauge, House, Info, LayoutDashboard, Lock, LogIn, LogOut, Mail, Menu, Mic, ShieldCheck, Sparkles, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "@/components/toaster"
import { ProtectedLink } from "@/components/auth/require-login"
import { maskPhone, signOut, useAuth } from "@/lib/auth"
import type { User } from "@/lib/store"
import { PRODUCTS, initials } from "@/lib/data"
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

export const NAV: { href: string; label: string; icon: typeof House; badge?: string }[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/loans", label: "Loans", icon: Wallet },
  { href: "/assess", label: "Smart Assessment", icon: Mic, badge: "NEW" },
  { href: "/tools", label: "EMI Tools", icon: Calculator },
  { href: "/about", label: "About Us", icon: Info },
  { href: "/contact", label: "Contact Us", icon: Mail },
]
const linkCls = "inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-navy transition-colors hover:bg-subtle"

export function SiteHeader() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const { user, ready } = useAuth()
  const isDsa = user?.role === "dsa"
  const loginHref = path === "/login" ? "/login" : `/login?next=${encodeURIComponent(path)}`
  const logout = () => { signOut(); toast("You have been logged out") }
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href))

  return (
    <>
      <div className="no-print bg-navy text-xs text-[#c9d4e3]">
        <div className="ff-container flex items-center justify-between gap-x-4 py-2">
          <div className="flex min-w-0 items-center gap-x-5">
            <span className="inline-flex items-center gap-1.5 truncate">
              <ShieldCheck className="size-3.5 shrink-0 text-gold" />
              <span className="hidden sm:inline">RBI-Regulated Lending Partners</span>
              <span className="sm:hidden">RBI-Regulated Partners</span>
            </span>
            <span className="hidden items-center gap-1.5 md:inline-flex"><Lock className="size-3.5 shrink-0 text-gold" /> 256-Bit Encrypted</span>
            <span className="hidden items-center gap-1.5 lg:inline-flex"><Sparkles className="size-3.5 shrink-0 text-gold" /> Zero Hidden Fees</span>
          </div>
          <span className="shrink-0 font-semibold text-gold">
            Demo Mode<span className="hidden sm:inline"> · Sample Data Only</span>
          </span>
        </div>
      </div>
      <header className="no-print sticky top-0 z-40 border-b border-border/80 bg-white/92 shadow-[0_1px_12px_rgb(10_25_47/0.06)] backdrop-blur-md">
        <div className="ff-container flex h-16 items-center gap-2.5 sm:h-[72px] sm:gap-6">
          <Link href="/" className="shrink-0" aria-label="FundenFlo home">
            <Image src="/brand/logo.png" alt="FundenFlo — The Right Funding, At the Right Time" width={178} height={40} priority className="h-9 w-[160px] sm:h-10 sm:w-[178px]" />
          </Link>
          <NavigationMenu viewport={false} className="ml-auto hidden xl:flex" aria-label="Main">
            <NavigationMenuList className="gap-0.5">
              {NAV.map((n) => n.href === "/loans" ? (
                <NavigationMenuItem key={n.href}>
                  <NavigationMenuTrigger className={cn(linkCls, "bg-transparent", isActive("/loans") && "bg-info-soft/60 text-navy-pressed")}>Loans</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <LoansMega />
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ) : (
                <NavigationMenuItem key={n.href}>
                  <NavigationMenuLink asChild>
                    {n.href === "/assess" ? (
                      <ProtectedLink href={n.href} className={cn(linkCls, isActive(n.href) && "bg-info-soft/60 text-navy-pressed")}>
                        {n.label}
                        {n.badge && <span className="rounded bg-gold px-1.5 py-px text-[9px] font-extrabold tracking-wide text-navy">{n.badge}</span>}
                      </ProtectedLink>
                    ) : (
                      <Link href={n.href} className={cn(linkCls, isActive(n.href) && "bg-info-soft/60 text-navy-pressed")}>
                        {n.label}
                        {n.badge && <span className="rounded bg-gold px-1.5 py-px text-[9px] font-extrabold tracking-wide text-navy">{n.badge}</span>}
                      </Link>
                    )}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          <div className="hidden items-center gap-2 xl:flex">
            {ready && (user ? (
              <UserMenu user={user} onLogout={logout} />
            ) : (
              <Button asChild variant="outline" className="h-10 rounded-xl border-input px-4 font-semibold text-navy">
                <Link href={loginHref}><LogIn /> Login</Link>
              </Button>
            ))}
            {ready && isDsa ? (
              <Button asChild className="h-10 rounded-xl bg-navy px-4 font-bold text-gold shadow-xs hover:bg-navy-pressed">
                <Link href="/dsa"><BriefcaseBusiness /> DSA Portal</Link>
              </Button>
            ) : (
              <Button asChild className="h-10 rounded-xl bg-gold px-4 font-bold text-navy shadow-[0_6px_16px_rgb(253_185_1/0.3)] hover:bg-[#ffc727]">
                <ProtectedLink href="/apply"><Gauge /> Check My Score</ProtectedLink>
              </Button>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2 xl:hidden">
            {ready && isDsa ? (
              <Button asChild size="sm" className="h-9 rounded-lg bg-navy px-3 text-xs font-bold text-gold shadow-xs hover:bg-navy-pressed">
                <Link href="/dsa">DSA Portal</Link>
              </Button>
            ) : (
              <Button asChild size="sm" className="h-9 rounded-lg bg-gold px-3 text-xs font-bold text-navy shadow-xs hover:bg-[#ffc727]">
                <ProtectedLink href="/apply">Check Score</ProtectedLink>
              </Button>
            )}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon-lg" aria-label="Open Menu"><Menu className="size-6" /></Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[86vw] max-w-72 overflow-y-auto pb-6">
                <SheetHeader>
                  <SheetTitle>
                    <Image src="/brand/logo.png" alt="FundenFlo" width={143} height={32} className="h-8 w-[143px]" />
                  </SheetTitle>
                </SheetHeader>
                <nav className="grid gap-1 px-4" aria-label="Mobile">
                  {NAV.map((n) => n.href === "/assess" ? (
                    <ProtectedLink
                      key={n.href}
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-navy hover:bg-subtle", isActive(n.href) && "bg-navy text-white hover:bg-navy")}
                    >
                      <n.icon className="size-4" /> {n.label}
                      {n.badge && <span className="ml-auto rounded bg-gold px-1.5 py-px text-[9px] font-extrabold text-navy">{n.badge}</span>}
                    </ProtectedLink>
                  ) : (
                    <Link
                      key={n.href}
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-navy hover:bg-subtle", isActive(n.href) && "bg-navy text-white hover:bg-navy")}
                    >
                      <n.icon className="size-4" /> {n.label}
                      {n.badge && <span className="ml-auto rounded bg-gold px-1.5 py-px text-[9px] font-extrabold text-navy">{n.badge}</span>}
                    </Link>
                  ))}
                </nav>
                <div className="px-4">
                  <Button asChild className="h-11 w-full rounded-xl bg-gold font-bold text-navy hover:bg-[#ffc727]"><ProtectedLink href="/apply" onClick={() => setOpen(false)}><Gauge /> Check My Score</ProtectedLink></Button>
                </div>
                <div className="mt-2 border-t px-4 pt-4">
                  {user ? (
                    <div className="grid gap-2.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-full bg-navy text-xs font-bold text-gold">{initials(user.name)}</span>
                        <div>
                          <div className="text-sm font-semibold text-navy">{user.name}</div>
                          <div className="ff-num text-xs text-muted-foreground">{maskPhone(user.phone)} · {isDsa ? "DSA / Agent" : "Borrower"}</div>
                        </div>
                      </div>
                      <Button asChild className="h-11 w-full rounded-xl bg-trust-blue font-semibold text-white hover:bg-navy-pressed">
                        <Link href={isDsa ? "/dsa" : "/dashboard"} onClick={() => setOpen(false)}>
                          {isDsa ? <BriefcaseBusiness /> : <LayoutDashboard />} {isDsa ? "DSA Agent Portal" : "My Dashboard"}
                        </Link>
                      </Button>
                      <Button variant="ghost" className="h-10 w-full rounded-xl border border-destructive/20 text-destructive hover:bg-destructive/5" onClick={() => { logout(); setOpen(false) }}><LogOut /> Logout</Button>
                    </div>
                  ) : (
                    <div className="grid gap-2">
                      <Button asChild variant="outline" className="h-11 w-full rounded-xl font-semibold text-navy"><Link href={loginHref} onClick={() => setOpen(false)}><LogIn /> Login With Mobile</Link></Button>
                      <Button asChild variant="ghost" className="h-10 w-full rounded-xl text-xs font-semibold text-trust-blue"><Link href="/login?role=dsa" onClick={() => setOpen(false)}><BriefcaseBusiness /> DSA / Agent Login</Link></Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  )
}

function UserMenu({ user, onLogout }: { user: User; onLogout: () => void }) {
  const isDsa = user.role === "dsa"
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-xl border border-input bg-white py-1 pr-2.5 pl-1 text-sm font-semibold text-navy hover:bg-subtle" aria-label="Account menu">
          <span className="grid size-8 place-items-center rounded-lg bg-navy text-xs font-bold text-gold">{initials(user.name)}</span>
          <span className="max-w-28 truncate">{user.name.split(" ")[0]}</span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-navy">{user.name}</span>
            <span className="shrink-0 rounded-full bg-info-soft px-2 py-0.5 text-[10px] font-bold text-trust-blue">{isDsa ? "DSA / Agent" : "Borrower"}</span>
          </div>
          <div className="ff-num text-xs font-normal text-muted-foreground">{maskPhone(user.phone)}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isDsa ? (
          <DropdownMenuItem asChild><Link href="/dsa"><BriefcaseBusiness /> DSA Agent Portal</Link></DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem asChild><Link href="/dashboard"><LayoutDashboard /> My Dashboard</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/result"><Gauge /> My Score Report</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/apply"><FileText /> Apply For A Loan</Link></DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive"><LogOut /> Logout</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function LoansMega() {
  const col = (seg: "business" | "individual") => PRODUCTS.filter((p) => p.seg === seg)
  return (
    <div className="grid w-[760px] grid-cols-[1fr_1fr_220px] gap-2 p-3">
      {(["business", "individual"] as const).map((seg) => (
        <div key={seg}>
          <div className="px-2 pt-1 pb-2 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">{seg === "business" ? "Business / MSME" : "Individuals"}</div>
          {col(seg).map((p) => (
            <NavigationMenuLink key={p.id} asChild>
              <Link href={`/loans/${p.id}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-subtle">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-info-soft/60 text-navy-pressed"><p.icon className="size-4" /></span>
                <span className="min-w-0"><span className="block text-sm font-semibold text-navy">{p.name}</span><span className="block text-xs text-muted-foreground">From {p.rate}</span></span>
              </Link>
            </NavigationMenuLink>
          ))}
        </div>
      ))}
      <div className="ff-navy-grad relative flex flex-col overflow-hidden rounded-xl p-4 text-white">
        <Image
          src="/brand/assess-smart-bg.jpg"
          alt=""
          fill
          sizes="260px"
          className="pointer-events-none object-cover object-center opacity-50 will-change-transform animate-[assessPan_8s_ease-in-out_infinite_alternate]"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,25,47,0.75)_0%,rgba(10,25,47,0.45)_55%,rgba(10,25,47,0.82)_100%)]" />
        <div className="relative flex flex-1 flex-col">
          <Mic className="size-6 text-gold" />
          <div className="mt-3 font-heading text-base font-semibold">Not Sure Which Loan?</div>
          <p className="mt-1 text-xs text-[#c9d4e3]">Just tell us about your business — get a credit assessment in a minute.</p>
          <div className="relative my-3 h-36 w-full overflow-hidden rounded-lg border border-white/10 bg-navy/50">
            <Image
              src="/brand/voice-card-photo.jpg"
              alt="Businesswoman speaking to a voice assistant on her phone"
              fill
              sizes="220px"
              className="object-cover object-[center_42%] opacity-90"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/50 to-transparent" />
          </div>
          <NavigationMenuLink asChild>
            <ProtectedLink href="/assess" className="mt-auto inline-flex items-center gap-1 rounded-lg bg-gold px-3 py-2 text-xs font-bold text-navy hover:bg-[#ffc727]">Speak Or Write <ArrowRight className="size-3.5" /></ProtectedLink>
          </NavigationMenuLink>
          <NavigationMenuLink asChild>
            <Link href="/loans" className="mt-2 text-xs font-semibold text-gold hover:underline">View & Compare All Loans →</Link>
          </NavigationMenuLink>
        </div>
      </div>
    </div>
  )
}
