"use client"
import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarClock, Check, Eye, FileText, IndianRupee, LayoutDashboard, LogOut, Menu, MessageSquare, PhoneCall, Plus, Search, ShieldCheck, Sparkles, TrendingUp, UserPlus, Users, Wallet, X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { toast } from "@/components/toaster"
import { maskPhone, signOut, useAuth } from "@/lib/auth"
import { PRODUCTS, initials, inr } from "@/lib/data"
import { createInitialDsaState, type DsaClientCase, type DsaLead, type DsaState, type LeadBucket } from "@/lib/dsa-data"
import { KEYS, useStored } from "@/lib/store"
import { ClientsTab, CommissionsTab, FirmSettingsTab, FollowUpsTab, ReferralsTab } from "@/components/dsa/dsa-sections"
import { cn } from "@/lib/utils"

type TabId = "overview" | "leads" | "clients" | "followups" | "referrals" | "commissions" | "profile"

let dsaSeq = 910
const nextId = (prefix: string) => `${prefix}-${++dsaSeq}`

const TABS: { id: TabId; label: string; short: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", short: "Home", icon: LayoutDashboard },
  { id: "leads", label: "Leads", short: "Leads", icon: TrendingUp },
  { id: "clients", label: "Clients", short: "Clients", icon: FileText },
  { id: "followups", label: "Follow-Ups", short: "Tasks", icon: CalendarClock },
  { id: "referrals", label: "Referrals", short: "Refer", icon: UserPlus },
  { id: "commissions", label: "Commissions", short: "Payouts", icon: Wallet },
  { id: "profile", label: "Profile & Settings", short: "Profile", icon: Users },
]

const MOBILE_BAR_TABS: TabId[] = ["overview", "leads", "clients", "commissions", "profile"]

export function DsaPortal() {
  const router = useRouter()
  const { user } = useAuth()
  const [stored, setStored, ready] = useStored<DsaState>(KEYS.dsa)
  const [tab, setTab] = useState<TabId>("overview")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [leadBucket, setLeadBucket] = useState<LeadBucket>("offered")
  const [search, setSearch] = useState("")
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null)
  const [revealTarget, setRevealTarget] = useState<DsaLead | null>(null)
  const [revealReason, setRevealReason] = useState("Initial eligibility discussion")
  const [newLeadOpen, setNewLeadOpen] = useState(false)
  const [noteText, setNoteText] = useState("")

  // New Lead / Client Form state
  const [lName, setLName] = useState("")
  const [lPhone, setLPhone] = useState("")
  const [lBiz, setLBiz] = useState("")
  const [lCat, setLCat] = useState(PRODUCTS[0]?.name || "Business Loan")
  const [lAmt, setLAmt] = useState("1500000")
  const [lCity, setLCity] = useState("Mumbai")
  const [lConsentMode, setLConsentMode] = useState<"sms" | "now">("sms")

  if (!ready) return <div className="grid min-h-dvh place-items-center p-6"><Card className="h-[460px] w-full max-w-4xl animate-pulse" /></div>

  const state: DsaState = stored ?? createInitialDsaState(user)
  const patchState = (next: Partial<DsaState>) => setStored({ ...state, ...next })

  const offered = state.leads.filter((l) => l.bucket === "offered")
  const active = state.leads.filter((l) => l.bucket === "active")
  const firstContactDue = active.filter((l) => l.callBy)
  const openFollowUps = state.followUps.filter((f) => f.status === "Open")
  const overdueFollowUps = openFollowUps.filter((f) => f.overdue)
  const payable = state.payouts.filter((p) => p.status === "Approved").reduce((s, p) => s + p.net, 0)
  const wonCount = state.leads.filter((l) => l.statusLabel.includes("Won")).length + state.clients.filter((c) => c.stage === "Disbursed").length
  const activeTabMeta = TABS.find((t) => t.id === tab) ?? TABS[0]

  const visibleLeads = state.leads.filter(
    (l) => l.bucket === leadBucket && (!search || `${l.borrower} ${l.business ?? ""} ${l.city} ${l.category} ${l.ref}`.toLowerCase().includes(search.toLowerCase())),
  )
  const selectedLead = state.leads.find((l) => l.id === selectedLeadId) ?? null

  const logoutDsa = () => {
    signOut()
    toast("Signed out of DSA Partner Desk")
    router.replace("/login?role=dsa")
  }

  const acceptLead = (id: string) => {
    patchState({
      leads: state.leads.map((l) =>
        l.id === id
          ? {
              ...l,
              bucket: "active",
              statusLabel: "First Contact Due",
              callBy: "Due in 2h",
              activities: [{ id: nextId("act"), type: "System", note: "Lead accepted by partner desk", at: "Just now" }, ...l.activities],
            }
          : l,
      ),
    })
    toast("Lead accepted — call the borrower soon")
  }

  const declineLead = (id: string) => {
    patchState({
      leads: state.leads.map((l) => (l.id === id ? { ...l, bucket: "closed", statusLabel: "Declined" } : l)),
    })
    toast("Lead declined and returned to routing")
  }

  const startCaseFromLead = (lead: DsaLead) => {
    const newCase: DsaClientCase = {
      id: nextId("cl"),
      ref: `FF-CASE-${++dsaSeq}`,
      client: lead.borrower,
      business: lead.business,
      phone: lead.phone,
      category: lead.category,
      amount: lead.amount,
      stage: "Documents Pending",
      progressPct: 25,
      updatedAt: "Just now",
    }
    patchState({
      clients: [newCase, ...state.clients],
      leads: state.leads.map((l) =>
        l.id === lead.id
          ? {
              ...l,
              statusLabel: "Application Started",
              activities: [{ id: nextId("act"), type: "System", note: `Created client case ${newCase.ref}`, at: "Just now" }, ...l.activities],
            }
          : l,
      ),
    })
    setSelectedLeadId(null)
    setTab("clients")
    toast(`Application ${newCase.ref} created for ${lead.borrower}`)
  }

  const confirmReveal = () => {
    if (!revealTarget || revealReason.trim().length < 3) return
    patchState({
      leads: state.leads.map((l) =>
        l.id === revealTarget.id
          ? {
              ...l,
              revealed: true,
              revealedReason: revealReason.trim(),
              activities: [{ id: nextId("act"), type: "System", note: `Phone number revealed: ${revealReason.trim()}`, at: "Just now" }, ...l.activities],
            }
          : l,
      ),
    })
    toast("Contact number revealed & view logged")
    setRevealTarget(null)
  }

  const addActivity = (leadId: string) => {
    if (!noteText.trim()) return
    patchState({
      leads: state.leads.map((l) =>
        l.id === leadId
          ? { ...l, activities: [{ id: nextId("act"), type: "Call", note: noteText.trim(), at: "Just now" }, ...l.activities] }
          : l,
      ),
    })
    setNoteText("")
    toast("Call / note logged")
  }

  const createLead = (e: React.FormEvent) => {
    e.preventDefault()
    if (lName.trim().length < 2 || !/^[6-9]\d{9}$/.test(lPhone)) {
      toast("Enter borrower name and valid 10-digit mobile")
      return
    }
    const amt = Math.max(50000, Number(lAmt) || 1000000)
    const ref = `LD-${4900 + (++dsaSeq % 900)}`
    const newLead: DsaLead = {
      id: nextId("ld"),
      ref,
      bucket: "active",
      borrower: lName.trim(),
      business: lBiz.trim() || undefined,
      phone: lPhone,
      revealed: true,
      category: lCat,
      amount: amt,
      tenureMonths: 48,
      city: lCity.trim() || "Mumbai",
      urgency: "Immediately",
      bestTime: "10:00 AM – 6:00 PM",
      statusLabel: lConsentMode === "now" ? "Consent Given" : "Consent SMS Sent",
      protectedUntil: "28 Feb 2027",
      source: "Partner Referral",
      purposeNote: `Added by ${state.firmName}`,
      activities: [
        { id: nextId("act"), type: "System", note: lConsentMode === "now" ? "Consent confirmed in person" : "Consent SMS link sent to borrower", at: "Just now" },
      ],
    }
    patchState({
      leads: [newLead, ...state.leads],
      referrals: [
        {
          id: nextId("rf"),
          borrower: newLead.borrower,
          phone: newLead.phone,
          status: "Protected Lead",
          consent: lConsentMode === "now" ? "Consent Given" : "Pending",
          protectedUntil: "28 Feb 2027",
          referredOn: "Today",
        },
        ...state.referrals,
      ],
    })
    setNewLeadOpen(false)
    setLName(""); setLPhone(""); setLBiz("")
    setTab("leads")
    setLeadBucket("active")
    toast(`${newLead.borrower} added & protected (${ref})`)
  }

  const advanceClientStage = (id: string) => {
    const order = ["Documents Pending", "Pre-Screened", "Health Score", "Lender Matches", "Submitted", "Sanctioned", "Disbursed"] as const
    patchState({
      clients: state.clients.map((c) => {
        if (c.id !== id) return c
        const idx = Math.min(order.length - 1, order.indexOf(c.stage) + 1)
        const stage = order[idx]
        return { ...c, stage, progressPct: Math.min(100, Math.round(((idx + 1) / order.length) * 100)), updatedAt: "Just now" }
      }),
    })
    toast("Client case stage updated")
  }

  const updateFollowUp = (id: string, status: "Done" | "Cancelled" | "Tomorrow") => {
    patchState({
      followUps: state.followUps.map((f) =>
        f.id !== id ? f : status === "Tomorrow" ? { ...f, dueLabel: "Tomorrow · 11:00 AM", overdue: false } : { ...f, status },
      ),
    })
    toast(status === "Tomorrow" ? "Snoozed till tomorrow" : `Follow-up marked ${status}`)
  }

  const badgeCount = (id: TabId) =>
    id === "leads" && offered.length > 0 ? offered.length : id === "followups" && openFollowUps.length > 0 ? openFollowUps.length : undefined

  return (
    <div className="flex min-h-dvh flex-col bg-[#f3f6fb] lg:flex-row">
      {/* ---------------- DESKTOP STANDALONE SIDEBAR ---------------- */}
      <aside className="ff-navy-grad hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-68 lg:shrink-0 lg:flex-col lg:border-r lg:border-white/10 lg:p-5 lg:text-white">
        <div className="flex items-center justify-between gap-2">
          <Image src="/brand/logo-white.png" alt="FundenFlo" width={144} height={32} className="h-8 w-[144px]" />
          <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold text-navy">DSA DESK</span>
        </div>

        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.07] p-3.5">
          <div className="truncate text-sm font-bold text-white">{state.firmName}</div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-[#c9d4e3]">
            <span className="inline-flex items-center gap-1 text-[#9be3b8]"><BadgeCheck className="size-3.5" /> KYC {state.kycStatus}</span>
            <span>·</span>
            <span>{state.level}</span>
          </div>
          <Button onClick={() => setNewLeadOpen(true)} className="mt-3 h-9 w-full rounded-xl bg-gold text-xs font-bold text-navy hover:bg-[#ffc727]">
            <Plus className="size-3.5" /> Add A Lead
          </Button>
        </div>

        <nav aria-label="DSA Portal navigation" className="mt-5 grid gap-1">
          {TABS.map((t) => {
            const active = tab === t.id
            const badge = badgeCount(t.id)
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all",
                  active ? "bg-white text-navy shadow-sm" : "text-[#c9d4e3] hover:bg-white/10 hover:text-white",
                )}
              >
                <t.icon className={cn("size-4 shrink-0", active ? "text-trust-blue" : "text-gold")} />
                <span className="flex-1 truncate">{t.label}</span>
                {badge !== undefined && (
                  <span className={cn("ff-num rounded-full px-2 py-0.5 text-[10px] font-bold", active ? "bg-gold text-navy" : "bg-white/15 text-gold")}>
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto grid gap-3 border-t border-white/10 pt-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold text-xs font-extrabold text-navy">
              {initials(user?.name || "A")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">{user?.name}</div>
              <div className="ff-num text-[11px] text-[#a9b6cf]">{user?.phone ? maskPhone(user.phone) : ""}</div>
            </div>
          </div>
          <Button variant="outline" onClick={logoutDsa} className="h-9 w-full rounded-xl border-white/20 bg-white/5 text-xs font-semibold text-white hover:bg-white/15 hover:text-white">
            <LogOut className="size-3.5" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* ---------------- MOBILE TOP APP BAR ---------------- */}
      <header className="ff-navy-grad sticky top-0 z-30 flex h-14 items-center justify-between gap-2 px-3.5 text-white shadow-md lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open partner menu" className="size-9 shrink-0 rounded-xl text-white hover:bg-white/10 hover:text-white">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="ff-navy-grad flex w-72 flex-col border-white/10 p-5 text-white">
              <SheetHeader className="p-0 text-left">
                <SheetTitle className="flex items-center justify-between gap-2">
                  <Image src="/brand/logo-white.png" alt="FundenFlo" width={136} height={30} className="h-7 w-[136px]" />
                  <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold text-navy">DSA</span>
                </SheetTitle>
              </SheetHeader>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.08] p-3.5">
                <div className="truncate text-sm font-bold text-white">{state.firmName}</div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-[#c9d4e3]">
                  <span className="inline-flex items-center gap-1 text-[#9be3b8]"><BadgeCheck className="size-3.5" /> KYC {state.kycStatus}</span>
                  <span>·</span>
                  <span>{state.level}</span>
                </div>
              </div>

              <nav className="mt-4 grid gap-1" aria-label="Mobile partner navigation">
                {TABS.map((t) => {
                  const active = tab === t.id
                  const badge = badgeCount(t.id)
                  return (
                    <button
                      key={t.id}
                      onClick={() => { setTab(t.id); setDrawerOpen(false) }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold",
                        active ? "bg-white text-navy" : "text-[#d4dfef] hover:bg-white/10",
                      )}
                    >
                      <t.icon className={cn("size-4 shrink-0", active ? "text-trust-blue" : "text-gold")} />
                      <span className="flex-1 truncate">{t.label}</span>
                      {badge !== undefined && (
                        <span className="ff-num rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-navy">{badge}</span>
                      )}
                    </button>
                  )
                })}
              </nav>

              <div className="mt-auto grid gap-3 border-t border-white/10 pt-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold text-xs font-extrabold text-navy">
                    {initials(user?.name || "A")}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{user?.name}</div>
                    <div className="ff-num text-[11px] text-[#a9b6cf]">{user?.phone ? maskPhone(user.phone) : ""}</div>
                  </div>
                </div>
                <Button variant="outline" onClick={logoutDsa} className="h-10 w-full rounded-xl border-white/20 bg-white/5 text-xs font-semibold text-white hover:bg-white/15 hover:text-white">
                  <LogOut className="size-3.5" /> Sign Out
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <div className="min-w-0">
            <div className="truncate font-heading text-sm font-bold text-white">{activeTabMeta.label}</div>
            <div className="truncate text-[11px] text-[#b8c6e3]">{state.firmName}</div>
          </div>
        </div>

        <Button size="sm" onClick={() => setNewLeadOpen(true)} className="h-8 shrink-0 rounded-lg bg-gold px-3 text-xs font-bold text-navy hover:bg-[#ffc727]">
          <Plus className="size-3.5" /> Add Lead
        </Button>
      </header>

      {/* ---------------- WORKSPACE MAIN COLUMN ---------------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop Top Workspace Bar */}
        <div className="hidden items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-8 py-4 lg:flex">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-trust-blue uppercase">
              <BriefcaseBusiness className="size-3.5 text-gold-deep" /> Partner Workspace
            </div>
            <h1 className="font-heading text-2xl font-bold text-navy">{activeTabMeta.label}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold", state.pausedLeads ? "bg-amber-50 text-gold-ink" : "bg-success-soft text-success")}>
              <span className={cn("size-2 rounded-full", state.pausedLeads ? "bg-gold-deep" : "bg-success")} />
              Leads {state.pausedLeads ? "Paused" : "Active"}
            </span>
            <span className="normal-case rounded-full border border-slate-200 bg-[#f6faff] px-3 py-1 text-xs font-semibold text-navy">
              Code: {state.firmCode}
            </span>
            <Button onClick={() => setNewLeadOpen(true)} className="h-10 rounded-xl bg-gold px-4 font-bold text-navy hover:bg-[#ffc727]">
              <Plus /> Add A Lead
            </Button>
          </div>
        </div>

        {/* Screen Content */}
        <div className="mx-auto w-full max-w-6xl min-w-0 flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-10">
          {tab === "overview" && (
            <div className="grid min-w-0 gap-5 sm:gap-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {[
                  ["Offers Waiting", String(offered.length), "Accept before expiry", "bg-gold-soft text-gold-ink", "leads"],
                  ["Active Leads", String(active.length), `${firstContactDue.length} call due`, "bg-blue-50 text-trust-blue", "leads"],
                  ["Follow-Ups", String(openFollowUps.length), `${overdueFollowUps.length} overdue`, "bg-amber-50 text-gold-ink", "followups"],
                  ["Payable Now", inr(payable, { short: true }), `${wonCount} disbursed`, "bg-success-soft text-success", "commissions"],
                ].map(([label, val, hint, tone, target]) => (
                  <button
                    key={label}
                    onClick={() => setTab(target as TabId)}
                    className="group min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-trust-blue/40 hover:shadow-md sm:p-5"
                  >
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold sm:text-[11px] ${tone}`}>{label}</span>
                    <div className="ff-num mt-2.5 font-heading text-2xl font-extrabold text-navy sm:text-3xl">{val}</div>
                    <div className="mt-1 flex items-center justify-between gap-1 text-[11px] text-muted-foreground sm:text-xs">
                      <span className="truncate">{hint}</span>
                      <ArrowRight className="size-3.5 shrink-0 text-trust-blue transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid min-w-0 gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:gap-6">
                <Card className="min-w-0 border-slate-200/90">
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-base text-navy sm:text-lg"><Sparkles className="size-5 shrink-0 text-gold-deep" /> Offers Waiting</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => { setLeadBucket("offered"); setTab("leads") }}>All Leads →</Button>
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    {offered.map((l) => (
                      <div key={l.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#fafcff] p-4 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-navy">{l.borrower}</span>
                            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold-ink">{l.respondBy}</span>
                          </div>
                          <div className="mt-1 text-xs text-muted-foreground">
                            {l.category} · <b className="ff-num text-navy">{inr(l.amount, { short: true })}</b> · {l.city} · {l.urgency}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => acceptLead(l.id)} className="flex-1 rounded-xl bg-trust-blue text-white hover:bg-navy-pressed sm:flex-initial"><Check /> Accept</Button>
                          <Button size="sm" variant="outline" onClick={() => declineLead(l.id)} className="flex-1 rounded-xl sm:flex-initial">Decline</Button>
                        </div>
                      </div>
                    ))}
                    {offered.length === 0 && (
                      <p className="rounded-xl bg-[#fafcff] p-5 text-center text-sm text-muted-foreground">No new offers waiting right now.</p>
                    )}
                  </CardContent>
                </Card>

                <div className="grid min-w-0 content-start gap-4">
                  <Card className="min-w-0 border-slate-200/90">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-base text-navy">Today&apos;s Follow-Ups</CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setTab("followups")}>View All</Button>
                    </CardHeader>
                    <CardContent className="grid gap-2.5">
                      {openFollowUps.slice(0, 3).map((f) => (
                        <div key={f.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-[#fafcff] p-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-navy">
                              <span>{f.borrower}</span>
                              {f.overdue && <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-bold text-destructive">Overdue</span>}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">{f.task}</div>
                            <div className="mt-1 text-[11px] font-medium text-trust-blue">{f.dueLabel}</div>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => updateFollowUp(f.id, "Done")} className="shrink-0 rounded-lg text-xs">Done</Button>
                        </div>
                      ))}
                      {openFollowUps.length === 0 && <p className="text-sm text-muted-foreground">All caught up for today!</p>}
                    </CardContent>
                  </Card>

                  <Card className="min-w-0 border-[#f3d98a] bg-[#fff9e6]">
                    <CardContent className="flex items-center justify-between gap-3 pt-5">
                      <div className="min-w-0">
                        <div className="text-xs font-bold tracking-wider text-gold-ink uppercase">Protected Referral Code</div>
                        <div className="normal-case mt-1 truncate font-heading text-xl font-extrabold text-navy">{state.firmCode}</div>
                        <div className="text-xs text-[#5a4200]">{state.referrals.length} protected referrals</div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => setTab("referrals")} className="shrink-0 rounded-xl bg-white">Referrals →</Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}

          {tab === "leads" && (
            <div className="grid min-w-0 gap-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid grid-cols-3 rounded-xl border border-slate-200 bg-white p-1 sm:inline-flex">
                  {([["offered", `Offers (${offered.length})`], ["active", `Working (${active.length})`], ["closed", `Closed (${state.leads.filter((l) => l.bucket === "closed").length})`]] as const).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setLeadBucket(id)}
                      className={cn("truncate rounded-lg px-2.5 py-2 text-xs font-semibold sm:px-3.5 sm:text-sm", leadBucket === id ? "bg-navy text-white" : "text-muted-foreground")}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search borrower, city…" className="h-10 bg-white pl-9" />
                  </div>
                  <Button onClick={() => setNewLeadOpen(true)} className="h-10 shrink-0 rounded-xl bg-gold font-bold text-navy hover:bg-[#ffc727]"><Plus /> Add</Button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {visibleLeads.map((l) => (
                  <Card key={l.id} className="min-w-0 border-slate-200/90 shadow-xs">
                    <CardContent className="grid gap-4 pt-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="normal-case text-xs font-bold text-trust-blue">{l.ref}</span>
                            <span className="rounded-full bg-subtle px-2 py-0.5 text-[10px] font-semibold text-navy">{l.source}</span>
                          </div>
                          <h3 className="mt-1 truncate text-base font-bold text-navy sm:text-lg">{l.borrower}</h3>
                          {l.business && <div className="truncate text-xs font-medium text-muted-foreground">{l.business}</div>}
                        </div>
                        <span className={cn(
                          "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
                          l.bucket === "offered" ? "bg-gold-soft text-gold-ink" : l.bucket === "closed" ? "bg-success-soft text-success" : "bg-info-soft text-trust-blue",
                        )}>
                          {l.statusLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#f6faff] p-3 text-center text-xs">
                        <div className="min-w-0"><div className="text-muted-foreground">Loan</div><div className="mt-0.5 truncate font-bold text-navy">{l.category}</div></div>
                        <div className="min-w-0"><div className="text-muted-foreground">Amount</div><div className="ff-num mt-0.5 font-bold text-navy">{inr(l.amount, { short: true })}</div></div>
                        <div className="min-w-0"><div className="text-muted-foreground">City</div><div className="mt-0.5 truncate font-bold text-navy">{l.city}</div></div>
                      </div>

                      <p className="text-xs leading-relaxed text-muted-foreground">{l.purposeNote}</p>

                      <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="ff-num flex flex-wrap items-center gap-1.5 text-xs font-semibold text-navy">
                          <PhoneCall className="size-3.5 text-trust-blue" />
                          {l.revealed ? l.phone : maskPhone(l.phone)}
                          {!l.revealed && l.bucket !== "offered" && (
                            <button onClick={() => setRevealTarget(l)} className="ml-1 inline-flex items-center gap-1 rounded bg-info-soft/70 px-2 py-0.5 text-[11px] font-bold text-trust-blue hover:bg-info-soft">
                              <Eye className="size-3" /> Show Number
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {l.bucket === "offered" ? (
                            <>
                              <Button size="sm" onClick={() => acceptLead(l.id)} className="flex-1 rounded-xl bg-trust-blue text-white hover:bg-navy-pressed sm:flex-initial"><Check /> Accept</Button>
                              <Button size="sm" variant="outline" onClick={() => declineLead(l.id)} className="flex-1 rounded-xl sm:flex-initial"><X /> Decline</Button>
                            </>
                          ) : (
                            <>
                              <Button size="sm" variant="outline" onClick={() => setSelectedLeadId(l.id)} className="flex-1 rounded-xl sm:flex-initial"><MessageSquare /> Details</Button>
                              {l.bucket === "active" && (
                                <Button size="sm" onClick={() => startCaseFromLead(l)} className="flex-1 rounded-xl bg-gold font-bold text-navy hover:bg-[#ffc727] sm:flex-initial">Start Case</Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {visibleLeads.length === 0 && (
                  <Card className="col-span-full p-8 text-center text-sm text-muted-foreground">No leads in this view.</Card>
                )}
              </div>
            </div>
          )}

          {tab === "clients" && (
            <ClientsTab clients={state.clients} onAddClient={() => setNewLeadOpen(true)} onAdvanceStage={advanceClientStage} />
          )}

          {tab === "followups" && <FollowUpsTab followUps={state.followUps} onStatus={updateFollowUp} />}

          {tab === "referrals" && (
            <ReferralsTab
              state={state}
              onAddLead={() => setNewLeadOpen(true)}
              onClaimBorrower={(mobile, note) => toast(`Attribution claim submitted for ${maskPhone(mobile)} — Ops reviews within 2 days (${note.slice(0, 24)}…)`)}
            />
          )}

          {tab === "commissions" && <CommissionsTab state={state} />}

          {tab === "profile" && <FirmSettingsTab state={state} onSave={patchState} />}

          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-trust-blue" />
            <span>Partner privacy active — all borrower number views, consents and commission records are audit logged.</span>
          </div>
        </div>
      </div>

      {/* ---------------- MOBILE FIXED BOTTOM APP BAR ---------------- */}
      <nav aria-label="Mobile app bar" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgb(10_25_47/0.08)] backdrop-blur-md lg:hidden">
        {MOBILE_BAR_TABS.map((id) => {
          const item = TABS.find((t) => t.id === id)!
          const active = tab === id
          const badge = badgeCount(id)
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn("relative flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition-colors", active ? "text-trust-blue" : "text-muted-foreground")}
            >
              {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-trust-blue" />}
              <div className="relative">
                <item.icon className="size-5" />
                {badge !== undefined && (
                  <span className="ff-num absolute -top-1 -right-2 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-extrabold text-navy">{badge}</span>
                )}
              </div>
              <span className="truncate">{item.short}</span>
            </button>
          )
        })}
      </nav>

      {/* ---------------- ADD LEAD / CLIENT DIALOG ---------------- */}
      <Dialog open={newLeadOpen} onOpenChange={setNewLeadOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add A Protected Borrower Lead</DialogTitle>
            <DialogDescription>Refer a borrower you know. The referral stays protected for {state.firmName}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={createLead} className="grid gap-4 pt-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Borrower Full Name</label>
                <Input value={lName} onChange={(e) => setLName(e.target.value)} placeholder="E.g. Ankit Verma" required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Mobile Number</label>
                <Input maxLength={10} value={lPhone} onChange={(e) => setLPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="9876543210" required />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Business Name (Optional)</label>
                <Input value={lBiz} onChange={(e) => setLBiz(e.target.value)} placeholder="E.g. Verma Traders" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">City</label>
                <Input value={lCity} onChange={(e) => setLCity(e.target.value)} placeholder="Mumbai" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Loan Type</label>
                <select value={lCat} onChange={(e) => setLCat(e.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm text-navy">
                  {PRODUCTS.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Required Amount (₹)</label>
                <Input type="number" value={lAmt} onChange={(e) => setLAmt(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-2">
              <span className="text-xs font-semibold text-navy">Borrower Consent</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {([["sms", "Send Consent Link By SMS"], ["now", "With Me & Agrees Now"]] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLConsentMode(id)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-left text-xs font-semibold",
                      lConsentMode === id ? "border-trust-blue bg-[#f3f8ff] text-trust-blue" : "border-slate-200 bg-white text-navy",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <Button type="submit" className="h-11 rounded-xl bg-gold font-bold text-navy hover:bg-[#ffc727]">
              Add Lead & Protect Referral <ArrowRight />
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* ---------------- REVEAL PHONE LOG DIALOG ---------------- */}
      <Dialog open={!!revealTarget} onOpenChange={(o) => !o && setRevealTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Show Borrower&apos;s Number</DialogTitle>
            <DialogDescription>Tell us why you need the number. Views are logged for borrower privacy.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 pt-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Reason</label>
              <Input value={revealReason} onChange={(e) => setRevealReason(e.target.value)} />
            </div>
            <Button onClick={confirmReveal} className="rounded-xl bg-trust-blue text-white hover:bg-navy-pressed">Reveal & Log View</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ---------------- LEAD DETAIL & ACTIVITY DIALOG ---------------- */}
      <Dialog open={!!selectedLead} onOpenChange={(o) => !o && setSelectedLeadId(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
          {selectedLead && (
            <>
              <DialogHeader>
                <div className="normal-case text-xs font-bold text-trust-blue">{selectedLead.ref} · {selectedLead.city}</div>
                <DialogTitle>{selectedLead.borrower}</DialogTitle>
                <DialogDescription>{selectedLead.category} · {inr(selectedLead.amount)} · {selectedLead.bestTime}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f6faff] p-3 text-sm">
                  <span className="ff-num font-bold text-navy">{selectedLead.revealed ? selectedLead.phone : maskPhone(selectedLead.phone)}</span>
                  {!selectedLead.revealed && (
                    <Button size="sm" variant="outline" onClick={() => setRevealTarget(selectedLead)} className="rounded-lg text-xs"><Eye /> Show Number</Button>
                  )}
                </div>
                <div>
                  <div className="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">Calls & Notes</div>
                  <div className="grid max-h-44 gap-2 overflow-y-auto">
                    {selectedLead.activities.map((a) => (
                      <div key={a.id} className="rounded-xl border border-slate-100 bg-[#fafcff] p-2.5 text-xs">
                        <div className="flex justify-between font-semibold text-navy"><span>{a.type}</span><span className="text-muted-foreground">{a.at}</span></div>
                        <p className="mt-0.5 text-muted-foreground">{a.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Log call outcome or borrower note…" />
                  <Button onClick={() => addActivity(selectedLead.id)} className="shrink-0 rounded-xl">Log Note</Button>
                </div>
                <div className="flex flex-col gap-2 border-t pt-3 sm:flex-row sm:justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      toast(`Offline conversion reported for ${selectedLead.borrower}`)
                      setSelectedLeadId(null)
                    }}
                    className="rounded-xl"
                  >
                    <IndianRupee /> Report Offline Loan
                  </Button>
                  <Button size="sm" onClick={() => startCaseFromLead(selectedLead)} className="rounded-xl bg-gold font-bold text-navy hover:bg-[#ffc727]">
                    Start Application <ArrowRight />
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
