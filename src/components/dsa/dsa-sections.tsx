"use client"
import { useState } from "react"
import {
  ArrowRight, BadgeCheck, Building2, CalendarClock, Check, Copy, MapPin, PauseCircle, Phone, Plus, UserCheck, UserPlus, Users, Wallet, X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/toaster"
import { maskPhone } from "@/lib/auth"
import { inr } from "@/lib/data"
import type { ClientStage, DsaClientCase, DsaFollowUp, DsaState } from "@/lib/dsa-data"
import type { PartnerKind } from "@/lib/store"
import { cn } from "@/lib/utils"

const STAGES: ClientStage[] = ["Documents Pending", "Pre-Screened", "Health Score", "Lender Matches", "Submitted", "Sanctioned", "Disbursed"]
let teamSeq = 10
const nextMemberId = () => `tm-${++teamSeq}`

export function ClientsTab({
  clients,
  onAddClient,
  onAdvanceStage,
}: {
  clients: DsaClientCase[]
  onAddClient: () => void
  onAdvanceStage: (id: string) => void
}) {
  const [filter, setFilter] = useState<string>("all")
  const filtered = clients.filter((c) => filter === "all" || c.stage === filter)

  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-navy sm:text-xl">Clients & Filed Cases</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">Track borrower files from document upload through lender disbursal.</p>
        </div>
        <Button onClick={onAddClient} className="h-10 w-full shrink-0 rounded-xl bg-gold font-bold text-navy hover:bg-[#ffc727] sm:w-auto">
          <Plus /> Add A Client
        </Button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {["all", ...STAGES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              filter === s ? "border-trust-blue bg-trust-blue text-white" : "border-slate-200 bg-white text-navy hover:bg-subtle",
            )}
          >
            {s === "all" ? `All (${clients.length})` : s}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <Card key={c.id} className="flex min-w-0 flex-col border-slate-200/90 shadow-xs">
            <CardContent className="flex flex-1 flex-col gap-4 pt-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="normal-case truncate text-xs font-semibold text-muted-foreground">{c.ref} · {c.updatedAt}</div>
                  <h3 className="mt-0.5 truncate text-base font-bold text-navy sm:text-lg">{c.client}</h3>
                  {c.business && <div className="truncate text-xs font-medium text-trust-blue">{c.business}</div>}
                </div>
                <span className={cn(
                  "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                  c.stage === "Disbursed" ? "bg-success-soft text-success" : "bg-info-soft/70 text-trust-blue",
                )}>
                  {c.stage}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f6faff] p-3 text-xs">
                <div className="min-w-0"><span className="text-muted-foreground">Category</span><div className="mt-0.5 truncate font-semibold text-navy">{c.category}</div></div>
                <div className="min-w-0"><span className="text-muted-foreground">Loan Amount</span><div className="ff-num mt-0.5 font-bold text-navy">{inr(c.amount, { short: true })}</div></div>
                <div className="min-w-0"><span className="text-muted-foreground">Lender</span><div className="mt-0.5 truncate font-semibold text-navy">{c.lender ?? "Shortlisting"}</div></div>
                <div className="min-w-0"><span className="text-muted-foreground">Phone</span><div className="ff-num mt-0.5 truncate font-semibold text-navy">{maskPhone(c.phone)}</div></div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-muted-foreground">Case Progress</span>
                  <b className="ff-num text-navy">{c.progressPct}%</b>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-trust-blue transition-all" style={{ width: `${c.progressPct}%` }} />
                </div>
              </div>

              {c.stage !== "Disbursed" && (
                <Button variant="outline" size="sm" onClick={() => onAdvanceStage(c.id)} className="mt-auto rounded-xl">
                  Move To Next Stage <ArrowRight />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card className="col-span-full p-8 text-center text-sm text-muted-foreground">No client cases in this stage.</Card>
        )}
      </div>
    </div>
  )
}

export function FollowUpsTab({
  followUps,
  onStatus,
}: {
  followUps: DsaFollowUp[]
  onStatus: (id: string, status: "Done" | "Cancelled" | "Tomorrow") => void
}) {
  const [view, setView] = useState<"Open" | "Done">("Open")
  const items = followUps.filter((f) => (view === "Open" ? f.status === "Open" : f.status !== "Open"))

  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-navy sm:text-xl">Follow-Ups</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">Calls and tasks scheduled for your borrower leads.</p>
        </div>
        <div className="inline-flex w-fit rounded-full border border-slate-200 bg-white p-1">
          {(["Open", "Done"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setView(t)}
              className={cn("rounded-full px-4 py-1.5 text-xs font-semibold", view === t ? "bg-navy text-white" : "text-muted-foreground")}
            >
              {t === "Open" ? `Open (${followUps.filter((f) => f.status === "Open").length})` : "Completed"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3">
        {items.map((f) => (
          <Card key={f.id} className="min-w-0 border-slate-200/90 shadow-2xs">
            <CardContent className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="normal-case text-xs font-bold text-trust-blue">{f.leadRef}</span>
                  <span className="font-bold text-navy">{f.borrower}</span>
                  {f.overdue && f.status === "Open" && (
                    <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-bold text-destructive">Overdue</span>
                  )}
                  {f.status !== "Open" && (
                    <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-bold text-success">{f.status}</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-navy/85">{f.task}</p>
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><CalendarClock className="size-3.5" /> {f.dueLabel}</span>
                  <span className="ff-num inline-flex items-center gap-1"><Phone className="size-3.5" /> {maskPhone(f.phone)}</span>
                  <span>Assigned: {f.assignee}</span>
                </div>
              </div>
              {f.status === "Open" && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => onStatus(f.id, "Done")} className="rounded-xl bg-success text-white hover:bg-success/90"><Check /> Done</Button>
                  <Button size="sm" variant="outline" onClick={() => onStatus(f.id, "Tomorrow")} className="rounded-xl">Tomorrow</Button>
                  <Button size="sm" variant="ghost" onClick={() => onStatus(f.id, "Cancelled")} className="rounded-xl text-muted-foreground"><X /> Cancel</Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && (
          <Card className="p-8 text-center text-sm text-muted-foreground">All caught up — no follow-ups in this view.</Card>
        )}
      </div>
    </div>
  )
}

export function ReferralsTab({
  state,
  onAddLead,
  onClaimBorrower,
}: {
  state: DsaState
  onAddLead: () => void
  onClaimBorrower: (mobile: string, note: string) => void
}) {
  const [claimOpen, setClaimOpen] = useState(false)
  const [claimPhone, setClaimPhone] = useState("")
  const [claimNote, setClaimNote] = useState("")

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast(`Copied ${code}`)
    } catch {
      toast(`Code: ${code}`)
    }
  }

  return (
    <div className="grid min-w-0 gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-navy sm:text-xl">Referrals & Protection</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">Share your referral code — referred borrowers stay protected for your firm.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button variant="outline" onClick={() => setClaimOpen((v) => !v)} className="h-10 rounded-xl">Claim A Borrower</Button>
          <Button onClick={onAddLead} className="h-10 rounded-xl bg-gold font-bold text-navy hover:bg-[#ffc727]"><Plus /> Refer A Borrower</Button>
        </div>
      </div>

      {claimOpen && (
        <Card className="border-trust-blue/30 bg-[#f6faff]">
          <CardHeader>
            <CardTitle className="text-base text-navy">Claim A Borrower</CardTitle>
            <CardDescription>Another firm holds this borrower, but you introduced them first? Submit details for Ops review.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-[200px_1fr_auto] md:items-end">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Borrower Mobile</label>
              <Input maxLength={10} value={claimPhone} onChange={(e) => setClaimPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="9876543210" className="bg-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">What Happened</label>
              <Input value={claimNote} onChange={(e) => setClaimNote(e.target.value)} placeholder="Dates of introduction / engagement details" className="bg-white" />
            </div>
            <Button
              onClick={() => {
                if (claimPhone.length < 10 || claimNote.trim().length < 8) {
                  toast("Enter a 10-digit mobile and brief explanation")
                  return
                }
                onClaimBorrower(claimPhone, claimNote.trim())
                setClaimPhone("")
                setClaimNote("")
                setClaimOpen(false)
              }}
              className="rounded-xl"
            >
              Send Claim
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["Firm Code", state.firmCode, "Share across your agency"],
          ["Your Agent Code", state.agentCode, "Tracks your direct borrowers"],
        ].map(([label, code, hint]) => (
          <Card key={label} className="min-w-0 border-slate-200/90">
            <CardContent className="flex items-center justify-between gap-3 pt-5">
              <div className="min-w-0">
                <div className="text-xs font-bold tracking-wider text-muted-foreground uppercase">{label}</div>
                <div className="normal-case mt-1 truncate font-heading text-xl font-extrabold tracking-wider text-navy sm:text-2xl">{code}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>
              </div>
              <Button variant="outline" size="sm" onClick={() => copy(code)} className="shrink-0 rounded-xl"><Copy /> Copy</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="min-w-0 border-slate-200/90">
        <CardHeader>
          <CardTitle className="text-base text-navy">Protected Referrals ({state.referrals.length})</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {state.referrals.map((r) => (
            <div key={r.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-[#fafcff] p-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="truncate font-bold text-navy">{r.borrower}</div>
                <div className="ff-num text-xs text-muted-foreground">{maskPhone(r.phone)} · Referred {r.referredOn}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={cn("rounded-full px-2.5 py-1 font-bold", r.consent === "Consent Given" ? "bg-success-soft text-success" : "bg-gold-soft text-gold-ink")}>{r.consent}</span>
                <span className="rounded-full bg-info-soft/70 px-2.5 py-1 font-semibold text-trust-blue">{r.status}</span>
                <span className="text-muted-foreground">Protected Until <b className="text-navy">{r.protectedUntil}</b></span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export function CommissionsTab({ state }: { state: DsaState }) {
  const payable = state.payouts.filter((p) => p.status === "Approved").reduce((s, p) => s + p.net, 0)
  const paidNet = state.payouts.filter((p) => p.status === "Paid").reduce((s, p) => s + p.net, 0)
  const paidGross = state.payouts.filter((p) => p.status === "Paid").reduce((s, p) => s + p.gross, 0)
  const totalTds = state.payouts.reduce((s, p) => s + p.tds, 0)

  return (
    <div className="grid min-w-0 gap-6">
      <div>
        <h2 className="text-lg font-bold text-navy sm:text-xl">Commissions & Payouts</h2>
        <p className="text-xs text-muted-foreground sm:text-sm">Payouts owed for disbursed loans and settlement UTR history.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card className="ff-navy-grad col-span-2 border-0 text-white sm:col-span-1">
          <CardContent className="pt-5">
            <div className="text-xs font-bold tracking-wider text-gold uppercase">Payable Now</div>
            <div className="ff-num mt-1 font-heading text-2xl font-extrabold text-white sm:text-3xl">{inr(payable)}</div>
            <div className="mt-1 text-xs text-[#c9d4e3]">Approved & queued</div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/90">
          <CardContent className="pt-5">
            <div className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Paid (Net)</div>
            <div className="ff-num mt-1 font-heading text-xl font-bold text-navy sm:text-2xl">{inr(paidNet)}</div>
            <div className="mt-1 text-xs text-muted-foreground">Credited via NEFT</div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/90">
          <CardContent className="pt-5">
            <div className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Gross Earned</div>
            <div className="ff-num mt-1 font-heading text-xl font-bold text-navy sm:text-2xl">{inr(paidGross + payable)}</div>
            <div className="mt-1 text-xs text-muted-foreground">Disbursed cases</div>
          </CardContent>
        </Card>
        <Card className="col-span-2 border-slate-200/90 sm:col-span-1">
          <CardContent className="pt-5">
            <div className="text-xs font-bold tracking-wider text-muted-foreground uppercase">TDS Deducted</div>
            <div className="ff-num mt-1 font-heading text-xl font-bold text-navy sm:text-2xl">{inr(totalTds)}</div>
            <div className="mt-1 text-xs text-muted-foreground">Section 194H @ 5%</div>
          </CardContent>
        </Card>
      </div>

      <Card className="min-w-0 border-slate-200/90">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-navy"><Wallet className="size-4 text-trust-blue" /> Commission Ledger & Payouts</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {state.payouts.map((p) => (
            <div key={p.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-[#fafcff] p-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="normal-case text-xs font-bold text-trust-blue">{p.ref}</span>
                  <span className="font-bold text-navy">{p.borrower}</span>
                  <span className="text-xs text-muted-foreground">· {p.lender}</span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>Loan: <b className="ff-num text-navy">{inr(p.loanAmount, { short: true })}</b></span>
                  <span>Gross: <b className="ff-num text-navy">{inr(p.gross)}</b></span>
                  <span>TDS: <b className="ff-num text-navy">{inr(p.tds)}</b></span>
                  {p.utr && <span className="normal-case break-all">UTR: <b className="text-navy">{p.utr}</b></span>}
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="sm:text-right">
                  <div className="ff-num font-heading text-lg font-bold text-navy">{inr(p.net)}</div>
                  <div className="text-[11px] text-muted-foreground">{p.paidOn ? `Paid ${p.paidOn}` : "Net Payout"}</div>
                </div>
                <span className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-xs font-bold",
                  p.status === "Paid" ? "bg-success-soft text-success" : p.status === "Approved" ? "bg-info-soft text-trust-blue" : "bg-gold-soft text-gold-ink",
                )}>
                  {p.status}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export function FirmSettingsTab({
  state,
  onSave,
}: {
  state: DsaState
  onSave: (patch: Partial<DsaState>) => void
}) {
  const [firmName, setFirmName] = useState(state.firmName)
  const [firmKind, setFirmKind] = useState<PartnerKind>(state.firmKind)
  const [pan, setPan] = useState(state.pan)
  const [gstin, setGstin] = useState(state.gstin)
  const [bankAccount, setBankAccount] = useState(state.bankAccount)
  const [ifsc, setIfsc] = useState(state.ifsc)
  const [holderName, setHolderName] = useState(state.holderName)
  const [pausedLeads, setPausedLeads] = useState(state.pausedLeads)
  const [maxOpenLeads, setMaxOpenLeads] = useState(String(state.maxOpenLeads))
  const [states, setStates] = useState(state.states)
  const [pincodes, setPincodes] = useState(state.pincodes)
  const [invitePhone, setInvitePhone] = useState("")
  const [inviteName, setInviteName] = useState("")

  const saveKyc = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ firmName: firmName.trim() || state.firmName, firmKind, pan: pan.toUpperCase(), gstin: gstin.toUpperCase(), bankAccount, ifsc: ifsc.toUpperCase(), holderName })
    toast("Firm profile & payout details saved")
  }

  const saveCapacity = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ pausedLeads, maxOpenLeads: Number(maxOpenLeads) || 25, states, pincodes })
    toast("Lead capacity & service areas saved")
  }

  const invite = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[6-9]\d{9}$/.test(invitePhone) || inviteName.trim().length < 2) {
      toast("Enter member name and valid 10-digit mobile number")
      return
    }
    onSave({
      team: [
        ...state.team,
        { id: nextMemberId(), name: inviteName.trim(), phone: invitePhone, role: "Team Member", status: "Active", since: "Today" },
      ],
    })
    toast(`Invitation sent to ${inviteName.trim()}`)
    setInviteName("")
    setInvitePhone("")
  }

  return (
    <div className="grid min-w-0 gap-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="min-w-0 border-slate-200/90">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base text-navy sm:text-lg"><Building2 className="size-5 text-trust-blue" /> Firm Profile & Payout KYC</CardTitle>
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-bold text-success"><BadgeCheck className="size-3.5" /> KYC {state.kycStatus}</span>
            </div>
            <CardDescription>Commission payouts are settled to this bank account after TDS.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveKyc} className="grid gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Firm Name</label>
                  <Input value={firmName} onChange={(e) => setFirmName(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Firm Type</label>
                  <select value={firmKind} onChange={(e) => setFirmKind(e.target.value as PartnerKind)} className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm text-navy">
                    <option value="dsa">DSA / Loan Agency</option>
                    <option value="ca">CA Firm</option>
                    <option value="connector">Connector</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">PAN</label>
                  <Input value={pan} onChange={(e) => setPan(e.target.value)} className="uppercase" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">GSTIN (Optional)</label>
                  <Input value={gstin} onChange={(e) => setGstin(e.target.value)} className="uppercase" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Bank Account No.</label>
                  <Input value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">IFSC Code</label>
                  <Input value={ifsc} onChange={(e) => setIfsc(e.target.value)} className="uppercase" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Account Holder</label>
                  <Input value={holderName} onChange={(e) => setHolderName(e.target.value)} />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs text-muted-foreground">
                <span>Level: <b className="text-navy">{state.level}</b> · Joined {state.joinedOn}</span>
                <Button type="submit" className="w-full rounded-xl bg-trust-blue text-white hover:bg-navy-pressed sm:w-auto">Save Details</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="min-w-0 border-slate-200/90">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-navy sm:text-lg"><MapPin className="size-5 text-trust-blue" /> Lead Capacity & Service Areas</CardTitle>
            <CardDescription>Control how many leads your firm receives and which pincodes you serve.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveCapacity} className="grid gap-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#fafcff] p-3.5">
                <div className="flex items-center gap-2.5">
                  <PauseCircle className={cn("size-5 shrink-0", pausedLeads ? "text-warning" : "text-trust-blue")} />
                  <div>
                    <div className="text-sm font-semibold text-navy">Pause New Leads</div>
                    <div className="text-xs text-muted-foreground">Stop receiving new offers temporarily</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPausedLeads((v) => !v)}
                  className={cn("shrink-0 rounded-full px-3.5 py-1 text-xs font-bold transition-colors", pausedLeads ? "bg-warning/20 text-warning" : "bg-success-soft text-success")}
                >
                  {pausedLeads ? "Paused" : "Active"}
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Max Open Leads At A Time</label>
                  <Input type="number" value={maxOpenLeads} onChange={(e) => setMaxOpenLeads(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Working Hours</label>
                  <Input value={state.workingHours} readOnly className="bg-subtle" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">States You Serve</label>
                <Input value={states} onChange={(e) => setStates(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Pincodes (Comma Separated)</label>
                <Textarea value={pincodes} onChange={(e) => setPincodes(e.target.value)} className="min-h-[70px]" />
              </div>
              <div className="flex justify-end border-t pt-3">
                <Button type="submit" className="w-full rounded-xl sm:w-auto">Save Settings</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card className="min-w-0 border-slate-200/90">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-navy sm:text-lg"><Users className="size-5 text-trust-blue" /> Team Members</CardTitle>
          <CardDescription>People in your firm who can work leads and file client cases.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3 md:grid-cols-2">
            {state.team.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-[#fafcff] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-gold"><UserCheck className="size-4" /></span>
                  <div className="min-w-0">
                    <div className="truncate font-bold text-navy">{m.name}</div>
                    <div className="ff-num text-xs text-muted-foreground">{maskPhone(m.phone)} · {m.role} · {m.since}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", m.status === "Active" ? "bg-success-soft text-success" : "bg-destructive/10 text-destructive")}>{m.status}</span>
                  {m.role !== "Owner" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const nextStatus = m.status === "Active" ? "Suspended" : "Active"
                        onSave({ team: state.team.map((x) => (x.id === m.id ? { ...x, status: nextStatus } : x)) })
                        toast(`${m.name} marked ${nextStatus}`)
                      }}
                      className="rounded-lg text-xs"
                    >
                      {m.status === "Active" ? "Suspend" : "Reactivate"}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={invite} className="grid gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Team Member Name</label>
              <Input value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="E.g. Priya Kulkarni" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Mobile Number</label>
              <Input maxLength={10} value={invitePhone} onChange={(e) => setInvitePhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="9876543210" />
            </div>
            <Button type="submit" variant="outline" className="w-full rounded-xl border-trust-blue/40 text-trust-blue hover:bg-[#f3f8ff] md:w-auto">
              <UserPlus /> Invite Member
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
