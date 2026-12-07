"use client"
import { useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight, Bell, Bot, Calculator, Check, CircleCheck, FileCheck, FileText, Gauge, IndianRupee, LayoutDashboard, ListChecks, Percent,
  ScanText, Sparkles, TrendingUp, Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { openChat } from "@/components/chat-widget"
import { toast } from "@/components/toaster"
import { ScoreTrend } from "@/components/dashboard/score-trend"
import { DOCS, inr, initials, productById } from "@/lib/data"
import { computeScore, simulateScore, type Profile, type ScoreResult } from "@/lib/scoring"
import { KEYS, useStored, type SavedOffer, type SavedResult } from "@/lib/store"
import { maskPhone, useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

/** Shown until the user runs their own assessment */
const DEMO_PROFILE: Profile = {
  type: "business", product: "business", name: "Ayesha Khan", businessName: "Khan Organic Foods", city: "Indore", industry: "Packaged foods",
  loanAmount: 1500000, tenureMonths: 48, creditScore: 705, existingEmi: 9000, vintageYears: 1, annualTurnover: 1800000, netProfit: 720000,
  gst: false, itrYears: 0, chequeBounces: 1, latePayments: 0, enquiries: 2, docs: ["pan", "kyc", "bank"],
}

const SIDE = [
  { id: "overview", label: "Overview", short: "Overview", icon: LayoutDashboard },
  { id: "application", label: "Application", short: "Tracker", icon: FileText },
  { id: "plan", label: "Improvement Plan", short: "Plan", icon: ListChecks },
  { id: "documents", label: "Documents", short: "Docs", icon: FileCheck },
  { id: "offers", label: "Offers", short: "Offers", icon: IndianRupee },
]

export function Dashboard() {
  const [saved, , ready] = useStored<SavedResult>(KEYS.result)
  // everything below reads the browser (localStorage, current date) — render it client-side only
  if (!ready) return <div className="ff-container py-10"><Card className="h-96 animate-pulse" /></div>
  return <DashboardBody saved={saved} />
}

function DashboardBody({ saved }: { saved: SavedResult | null }) {
  const [offer, setOffer] = useStored<SavedOffer>(KEYS.offer)
  const { user } = useAuth()
  const [tasks, setTasks] = useStored<string[]>(KEYS.tasks)
  const done = useMemo(() => tasks ?? [], [tasks])

  const isDemo = !saved
  const raw = useMemo(() => saved?.raw ?? DEMO_PROFILE, [saved])
  const r: ScoreResult = useMemo(() => computeScore(raw), [raw])
  const projected = useMemo(() => (done.length ? simulateScore(r.profile, done).score : null), [done, r.profile])
  const history = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(); d.setMonth(d.getMonth() - (5 - i))
      return d.toLocaleString("en-IN", { month: "short" })
    })
    const offs = [-58, -44, -39, -22, -14, 0]
    return months.map((m, i) => ({ label: m, value: Math.max(300, r.score + offs[i]) }))
  }, [r.score])

  const p = r.profile
  const name = user?.name || p.name || "there" // greet the logged-in account
  const reqDocs = DOCS[p.type].filter((d) => d.req)
  const docsReady = reqDocs.filter((d) => p.docs.includes(d.id)).length
  const toggleTask = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    setTasks(next)
    if (!done.includes(id)) toast("Nice! Task marked done — projected score updated")
  }

  const timeline = [
    { t: "Profile Created", s: saved ? new Date(saved.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Demo", done: true },
    { t: "AI Assessment Complete", s: `FundenFlo Score ${r.score}`, done: true },
    { t: offer ? `Offer Selected — ${offer.name}` : "Choose A Lender Offer", s: offer ? `${offer.rate}% · ${inr(offer.amount, { short: true })}` : "Compare matched offers below", done: !!offer, current: !offer },
    { t: "Document Verification", s: `${docsReady}/${reqDocs.length} key documents verified`, done: !!offer && docsReady === reqDocs.length, current: !!offer && docsReady < reqDocs.length },
    { t: "Lender Sanction", s: offer ? `Expected in ${offer.speed}` : "After documents", done: false, current: !!offer && docsReady === reqDocs.length },
    { t: "Disbursal", s: "Funds credited to your account", done: false },
  ]

  return (
    <div className="ff-container grid items-start gap-6 py-6 sm:py-8 lg:grid-cols-[230px_1fr] [&>*]:min-w-0">
      {/* ---------- side ---------- */}
      <aside className="hidden lg:sticky lg:top-24 lg:block">
        <Card className="py-4">
          <CardContent className="px-3">
            <div className="mb-3 flex items-center gap-3 border-b px-2 pb-4">
              <span className="grid size-10 place-items-center rounded-full bg-navy text-sm font-bold text-gold">{initials(user?.name || p.name)}</span>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-navy">{user?.name || p.name || "Demo user"}</div>
                <div className="truncate text-xs text-muted-foreground">{user ? maskPhone(user.phone) : p.type === "business" ? p.businessName || "Business" : "Individual"}</div>
              </div>
            </div>
            <nav className="grid gap-0.5">
              {SIDE.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-navy hover:bg-subtle">
                  <s.icon className="size-4 text-trust-blue" /> {s.label}
                </a>
              ))}
              <Link href="/tools" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-navy hover:bg-subtle"><Calculator className="size-4 text-trust-blue" /> EMI Tools</Link>
            </nav>
            <button onClick={() => openChat()} className="mt-4 flex w-full items-center gap-2 rounded-xl bg-gold-soft p-3 text-left text-xs text-[#5a4200]">
              <Bot className="size-5 shrink-0 text-gold-deep" /> <span><b className="text-navy">Need Help?</b><br />Ask Flo, 24×7</span>
            </button>
          </CardContent>
        </Card>
      </aside>

      {/* ---------- main ---------- */}
      <div className="grid min-w-0 gap-5 sm:gap-6">
        <nav aria-label="Dashboard sections" className="sticky top-16 z-20 -mx-4 grid grid-cols-5 gap-1 border-b border-slate-200/80 bg-white/95 px-2 py-1.5 shadow-2xs backdrop-blur-md sm:top-[72px] sm:-mx-6 sm:px-4 lg:hidden">
          {SIDE.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-navy transition-colors hover:bg-[#f3f8ff] hover:text-trust-blue">
              <s.icon className="size-4 shrink-0 text-trust-blue" />
              <span className="max-w-full truncate px-0.5">{s.short}</span>
            </a>
          ))}
        </nav>
        {isDemo && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f3d98a] bg-gold-soft/70 px-4 py-3 text-sm text-[#5a4200]">
            <span><b className="text-navy">No assessment yet.</b> Showing a sample profile below — run your own to see your real numbers.</span>
            <div className="flex gap-2">
              <Button asChild size="sm"><Link href="/apply">Check My Score</Link></Button>
            </div>
          </div>
        )}

          <section id="overview" className="relative scroll-mt-36 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_right,#1e4b8f_0%,#0a192f_55%,#061121_100%)] p-5 text-white shadow-[0_24px_60px_-15px_rgb(10_25_47/0.35)] sm:p-7 lg:scroll-mt-24">
            <Image
              src="/brand/about-hero-bg.jpg"
              alt=""
              fill
              sizes="100vw"
              className="pointer-events-none object-cover object-center opacity-75 will-change-transform animate-[assessPan_10s_ease-in-out_infinite_alternate]"
            />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(95deg,rgba(10,25,47,0.72)_0%,rgba(10,25,47,0.4)_55%,rgba(10,25,47,0.18)_100%)]" />
            <div className="pointer-events-none absolute -top-24 -right-16 size-72 animate-pulse rounded-full bg-gold/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 animate-pulse rounded-full bg-trust-blue/30 blur-3xl" />
            <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(56,189,248,0.16),rgba(253,185,1,0.12),transparent)] animate-[heroSweep_5s_ease-in-out_infinite]" />
            <span className="pointer-events-none absolute top-[22%] right-[28%] size-2 animate-bounce rounded-full bg-gold/75 blur-[1px]" style={{ animationDuration: "3s" }} />
            <span className="pointer-events-none absolute bottom-[24%] right-[42%] size-1.5 animate-pulse rounded-full bg-sky-300/80" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs font-semibold text-gold">
                  <Sparkles className="size-3.5" /> Welcome back
                </div>
                <h1 className="mt-2.5 text-2xl font-bold text-white sm:text-3xl">{name} 👋</h1>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#c9d4e3] sm:text-base">
                  {offer ? <>Your application with <b className="text-white">{offer.name}</b> is moving. Complete your documents to speed up sanction.</> : <>You&apos;re eligible for up to <b className="text-gold">{inr(r.eligible, { short: true })}</b>. Pick an offer to start your application.</>}
                </p>
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap">
                  <Button asChild className="h-11 rounded-xl bg-gold px-5 font-bold text-navy shadow-[0_10px_24px_rgb(253_185_1/0.28)] hover:bg-[#ffc727]"><Link href="/result"><Gauge /> Full Score Report</Link></Button>
                  <Button className="h-11 rounded-xl border border-white/25 bg-white/10 px-5 text-white backdrop-blur-xs hover:bg-white/20" onClick={() => openChat("Why is my score low?")}><Bot /> Ask Flo</Button>
                </div>
              </div>

              <div className="flex w-full items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-md sm:w-auto sm:gap-5 sm:px-6 sm:py-5">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border border-white/20 shadow-md sm:size-22">
                  <Image src="/brand/dashboard-hero.jpg" alt="FundenFlo Loan Readiness" fill sizes="88px" className="object-cover" />
                </div>
                <div className="relative grid size-18 shrink-0 place-items-center sm:size-24">
                  <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(255 255 255 / 0.14)" strokeWidth="10" />
                    <circle
                      cx="50" cy="50" r="42" fill="none" stroke="#fdb901" strokeWidth="10" strokeLinecap="round"
                      strokeDasharray={264}
                      strokeDashoffset={264 - (Math.min(900, Math.max(300, r.score)) - 300) / 600 * 264}
                    />
                  </svg>
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="ff-num font-heading text-xl font-extrabold text-white sm:text-3xl">{r.score}</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold tracking-wider text-[#b8c6e3] uppercase sm:text-xs">FundenFlo Score</div>
                  <div className="mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white sm:text-xs"><TrendingUp className="size-3.5 shrink-0 text-gold" /> +14 · {r.grade.label}</div>
                </div>
              </div>
            </div>
          </section>

          {/* Quick App Action Tiles (Navi / CRED style) */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
            {[
              { href: "/result", label: "Score Report", icon: Gauge, tone: "bg-blue-50 text-trust-blue ring-blue-200/70" },
              { href: "/tools", label: "EMI Tools", icon: Calculator, tone: "bg-amber-50 text-gold-ink ring-amber-200/70" },
              { href: "/assess", label: "Smart Check", icon: ScanText, tone: "bg-emerald-50 text-success ring-emerald-200/70" },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 text-center shadow-2xs transition-all hover:-translate-y-0.5 hover:border-trust-blue/40 hover:shadow-sm sm:flex-row sm:justify-start sm:gap-3 sm:p-4 sm:text-left"
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset transition-transform group-hover:scale-105 ${a.tone}`}>
                  <a.icon className="size-5" />
                </span>
                <span className="text-[11px] leading-tight font-bold text-navy sm:text-sm">{a.label}</span>
              </Link>
            ))}
            <button
              onClick={() => openChat()}
              className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-3 text-center shadow-2xs transition-all hover:-translate-y-0.5 hover:border-trust-blue/40 hover:shadow-sm sm:flex-row sm:justify-start sm:gap-3 sm:p-4 sm:text-left"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/70 transition-transform group-hover:scale-105">
                <Bot className="size-5" />
              </span>
              <span className="text-[11px] leading-tight font-bold text-navy sm:text-sm">Ask Flo AI</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Stat icon={IndianRupee} tone="bg-blue-50 text-trust-blue ring-blue-200/60" label="Eligible Amount" value={inr(r.eligible, { short: true })} sub={productById(p.product).name} />
            <Stat icon={Percent} tone="bg-amber-50 text-gold-ink ring-amber-200/60" label="Best Rate" value={`${r.offers[0]?.rate ?? r.rate}%`} sub={r.offers[0]?.name} />
            <Stat icon={Sparkles} tone="bg-emerald-50 text-success ring-emerald-200/60" label="Approval Chance" value={`${Math.round(r.approval * 100)}%`} sub="With Best-Match Lender" />
            <Stat icon={FileCheck} tone="bg-indigo-50 text-indigo-700 ring-indigo-200/60" label="Documents Ready" value={`${docsReady}/${reqDocs.length}`} sub={docsReady === reqDocs.length ? "All Key Docs In" : "Upload The Rest"} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
              <Card id="application" className="scroll-mt-36 lg:scroll-mt-24">
                <CardHeader>
                  <CardTitle className="font-heading text-lg font-semibold text-navy">Application Tracker</CardTitle>
                  <CardDescription>{productById(p.product).name} · {inr(p.loanAmount, { short: true })} · {p.tenureMonths} months</CardDescription>
                </CardHeader>
                <CardContent>
                  <ol>
                    {timeline.map((s, i) => (
                      <li key={s.t} className="relative flex gap-3.5 pb-5 last:pb-0">
                        {i < timeline.length - 1 && <span className={cn("absolute top-7 bottom-0 left-[11px] w-0.5", s.done ? "bg-success" : "bg-border")} />}
                        <span className={cn("z-10 grid size-6 shrink-0 place-items-center rounded-full border-2 bg-white",
                          s.done && "border-success bg-success text-white", s.current && "border-gold-deep ring-4 ring-gold-soft")}>
                          {s.done ? <Check className="size-3.5" /> : s.current ? <span className="size-2 rounded-full bg-gold-deep" /> : null}
                        </span>
                        <div>
                          <div className={cn("text-sm font-semibold", s.done || s.current ? "text-navy" : "text-muted-foreground")}>{s.t}</div>
                          <div className="text-xs text-muted-foreground">{s.s}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-heading text-lg font-semibold text-navy">Score Trend</CardTitle>
                  <CardDescription>Last 6 months{projected ? ` · projected ${projected} after your completed tasks` : " · tick tasks in your plan to see the projection"}</CardDescription>
                </CardHeader>
                <CardContent><ScoreTrend points={history} projected={projected} /></CardContent>
              </Card>
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-2">
              <Card id="plan" className="scroll-mt-36 lg:scroll-mt-24">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-heading text-lg font-semibold text-navy"><ListChecks className="size-5 text-gold-deep" /> Your Improvement Plan</CardTitle>
                  <CardDescription>AI-picked actions, biggest gain first. Mark them done as you go.</CardDescription>
                </CardHeader>
                <CardContent>
                  {r.improvements.length === 0 ? (
                    <p className="flex items-center gap-2 text-sm text-success"><CircleCheck className="size-4" /> Your profile is already in great shape.</p>
                  ) : (
                    <div className="divide-y">
                      {r.improvements.map((imp) => (
                        <label key={imp.id} className="flex cursor-pointer items-start gap-3 py-3">
                          <Checkbox checked={done.includes(imp.id)} onCheckedChange={() => toggleTask(imp.id)} className="mt-0.5" aria-label={imp.t} />
                          <div className="flex-1">
                            <div className={cn("text-sm font-semibold text-navy", done.includes(imp.id) && "text-muted-foreground line-through")}>{imp.t}</div>
                            <div className="text-xs text-muted-foreground">{imp.d}</div>
                          </div>
                          <span className="ff-num text-xs font-bold text-success">+{imp.gain}</span>
                        </label>
                      ))}
                    </div>
                  )}
                  {projected && (
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-success-soft px-4 py-3 text-sm">
                      <span className="text-success">Projected score with completed tasks</span>
                      <b className="ff-num text-lg text-navy">{r.score} → {projected}</b>
                    </div>
                  )}
                </CardContent>
              </Card>

                <Card id="documents" className="scroll-mt-36 lg:scroll-mt-24">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-heading text-lg font-semibold text-navy"><FileCheck className="size-5 text-trust-blue" /> Documents</CardTitle>
                    <CardDescription>{docsReady} of {reqDocs.length} key documents verified</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4 h-2 overflow-hidden rounded-full bg-track"><div className="h-full rounded-full bg-success" style={{ width: `${(docsReady / reqDocs.length) * 100}%` }} /></div>
                    <ul className="grid gap-2">
                      {DOCS[p.type].map((d) => {
                        const ok = p.docs.includes(d.id)
                        return (
                          <li key={d.id} className="flex flex-wrap items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm">
                            <span className={cn("grid size-7 shrink-0 place-items-center rounded-md", ok ? "bg-success-soft text-success" : "bg-subtle text-muted-foreground")}>{ok ? <Check className="size-4" /> : <FileText className="size-4" />}</span>
                            <span className="min-w-0 flex-1 font-medium text-navy">{d.name}{!d.req && <span className="ml-1 text-xs font-normal text-muted-foreground">(Optional)</span>}</span>
                            {ok ? <span className="shrink-0 text-xs font-semibold text-success">Verified</span> : (
                              <Button asChild size="xs" variant="outline" className="shrink-0"><Link href={`/apply?type=${p.type}`}><Upload /> Upload</Link></Button>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </CardContent>
                </Card>
              </div>

                <Card id="offers" className="scroll-mt-36 lg:scroll-mt-24">
                  <CardHeader>
                    <CardTitle className="font-heading text-lg font-semibold text-navy">Top Offers For You</CardTitle>
                    <CardDescription>Demo lenders · terms based on your FundenFlo Score</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4 md:grid-cols-3">
                    {r.offers.slice(0, 3).map((o, i) => {
                      const sel = offer?.code === o.code
                      return (
                        <div key={o.code} className={cn("relative flex flex-col overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md", sel ? "border-success ring-4 ring-success-soft" : i === 0 ? "border-gold ring-4 ring-gold-soft" : "border-slate-200/90")}>
                          <span className="absolute inset-x-0 top-0 h-1" style={{ background: o.color }} />
                          <div className="flex items-center gap-3 pt-0.5">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl text-xs font-extrabold text-white shadow-xs" style={{ background: o.color }}>{o.code}</span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5 font-bold text-navy">
                                <span className="truncate">{o.name}</span>
                                {i === 0 && <span className="rounded bg-gold px-1.5 py-px text-[9px] font-extrabold text-navy">BEST MATCH</span>}
                              </div>
                              <div className="text-xs text-muted-foreground">{o.type}</div>
                            </div>
                          </div>
                          <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#f6faff] p-3 text-sm">
                            <div><div className="text-[11px] text-muted-foreground">Rate</div><b className="ff-num text-base text-navy sm:text-lg">{o.rate}%</b></div>
                            <div><div className="text-[11px] text-muted-foreground">Amount</div><b className="ff-num text-base text-navy sm:text-lg">{inr(o.amount, { short: true })}</b></div>
                            <div><div className="text-[11px] text-muted-foreground">EMI</div><b className="ff-num text-navy">{inr(o.emi)}</b></div>
                            <div><div className="text-[11px] text-muted-foreground">Approval</div><b className="ff-num text-success">{o.chance}%</b></div>
                          </div>
                          <Button
                            className="mt-5 rounded-xl"
                            variant={sel ? "outline" : "default"}
                            disabled={o.chance < 10}
                            onClick={() => { setOffer({ code: o.code, name: o.name, rate: o.rate, amount: o.amount, speed: o.speed, at: new Date().toISOString() }); toast(`Offer from ${o.name} selected`) }}
                          >
                            {sel ? <><CircleCheck className="text-success" /> Selected</> : <>Select Offer <ArrowRight /></>}
                          </Button>
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2 font-heading text-lg font-semibold text-navy"><Bell className="size-5 text-trust-blue" /> Recent Activity</CardTitle></CardHeader>
                  <CardContent className="grid gap-3 text-sm">
                    {[
                      [ScanText, `AI assessment completed — score ${r.score} (${r.grade.label})`, "Just now"],
                      [Sparkles, r.improvements.length ? `${r.improvements.length} improvement actions found — the top one adds +${r.improvements[0].gain} points` : "No improvement actions needed — profile is in great shape", "Just now"],
                      [IndianRupee, `${r.offers.length} lenders matched for ${productById(p.product).name}`, "Just now"],
                      ...(offer ? [[CircleCheck, `You selected ${offer.name} at ${offer.rate}%`, new Date(offer.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })]] : []),
                    ].map(([Icon, t, time], i) => {
                      const I = Icon as React.ElementType
                      return (
                        <div key={i} className="flex items-start gap-3">
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-subtle text-trust-blue"><I className="size-4" /></span>
                          <span className="min-w-0 flex-1 text-navy">{t as string}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">{time as string}</span>
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>
              </div>
          </div>
          )
}

          function Stat({icon: Icon, tone, label, value, sub }: {icon: React.ElementType; tone: string; label: string; value: string; sub?: string }) {
  return (
          <Card className="rounded-2xl border-slate-200/90 py-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
            <CardContent className="grid gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[10px] font-bold tracking-wider text-muted-foreground uppercase sm:text-[11px]">{label}</span>
                <span className={`grid size-8 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${tone}`}><Icon className="size-4" /></span>
              </div>
              <div className="ff-num font-heading text-xl font-extrabold text-navy sm:text-2xl">{value}</div>
              {sub && <div className="truncate text-xs text-muted-foreground">{sub}</div>}
            </CardContent>
          </Card>
          )
}
