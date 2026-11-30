"use client"
import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Building2, CircleCheck, LoaderCircle, Lock, MessageSquareText, PencilLine, Smartphone, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { isValidMobile, knownUser, maskPhone, signIn } from "@/lib/auth"
import type { PartnerKind, User, UserRole } from "@/lib/store"
import { cn } from "@/lib/utils"

type Step = "phone" | "otp" | "profile"
const RESEND_SECS = 30
const MAX_TRIES = 3

const ROLES: { id: UserRole; label: string; hint: string; icon: typeof UserRound }[] = [
  { id: "borrower", label: "Loan Borrower", hint: "For yourself or your business", icon: UserRound },
  { id: "dsa", label: "DSA / Loan Agent", hint: "Refer and file cases for clients", icon: BriefcaseBusiness },
]

const PARTNER_KINDS: { id: PartnerKind; label: string }[] = [
  { id: "dsa", label: "DSA / Loan Agency" },
  { id: "ca", label: "CA Firm" },
  { id: "connector", label: "Connector" },
]

/** Phone → OTP → (new users) name & consent, with Borrower / DSA Agent role switch. */
export function LoginForm({
  onDone,
  reason,
  defaultRole = "borrower",
  lockRole = false,
  className,
}: {
  onDone: (u: User, isNew: boolean) => void
  reason?: string
  defaultRole?: UserRole
  lockRole?: boolean
  className?: string
}) {
  const [role, setRole] = useState<UserRole>(defaultRole)
  const [step, setStep] = useState<Step>("phone")
  const [phone, setPhone] = useState("")
  const [whatsapp, setWhatsapp] = useState(true)
  const [otp, setOtp] = useState("")
  const [code, setCode] = useState("")
  const [sms, setSms] = useState(false)
  const [left, setLeft] = useState(0)
  const [tries, setTries] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [shake, setShake] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [firmName, setFirmName] = useState("")
  const [firmKind, setFirmKind] = useState<PartnerKind>("dsa")
  const [consent, setConsent] = useState(true)
  const phoneRef = useRef<HTMLInputElement>(null)
  const otpRef = useRef<HTMLInputElement>(null)

  // resend countdown
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [left])

  const fail = (msg: string) => {
    setErr(msg); setShake(true)
    setTimeout(() => setShake(false), 450)
  }

  const sendOtp = (resend = false) => {
    if (!isValidMobile(phone)) return fail("Enter a valid 10-digit Indian mobile number (starts with 6–9).")
    setErr(null); setBusy(true); setSms(false)
    setTimeout(() => {
      const c = String(Math.floor(100000 + Math.random() * 900000))
      setCode(c); setOtp(""); setTries(0); setLeft(RESEND_SECS); setBusy(false); setStep("otp")
      setTimeout(() => setSms(true), resend ? 600 : 1200)
    }, 900)
  }

  const verify = (value = otp) => {
    if (value.length < 6) return fail("Enter all 6 digits of the OTP.")
    setBusy(true); setErr(null)
    setTimeout(() => {
      setBusy(false)
      if (value !== code) {
        const t = tries + 1
        setTries(t); setOtp("")
        setTimeout(() => otpRef.current?.focus(), 0)
        return fail(t >= MAX_TRIES ? "Too many wrong attempts. Please request a new OTP." : `Incorrect OTP. ${MAX_TRIES - t} attempt${MAX_TRIES - t > 1 ? "s" : ""} left.`)
      }
      const known = knownUser(phone)
      if (known) {
        const defaultFirm = role === "dsa" ? known.firmName || `${known.name.split(" ")[0]} Capital & Loan Advisory` : known.firmName
        onDone(signIn(phone, known.name, known.email, { role, firmName: defaultFirm, firmKind: known.firmKind ?? (role === "dsa" ? "dsa" : undefined) }), false)
      } else {
        setStep("profile")
      }
    }, 700)
  }

  const finish = () => {
    if (name.trim().length < 2) return fail("Please enter your full name.")
    if (role === "dsa" && firmName.trim().length < 2) return fail("Please enter your DSA firm or agency name.")
    if (!consent) return fail("Please accept the consent to continue.")
    onDone(
      signIn(phone, name.trim(), email.trim() || undefined, {
        role,
        firmName: role === "dsa" ? firmName.trim() : undefined,
        firmKind: role === "dsa" ? firmKind : undefined,
      }),
      true,
    )
  }

  return (
    <div className={cn("w-full", className)}>
      {/* progress dots */}
      <div className="mb-5 flex items-center gap-2" aria-hidden>
        {(["phone", "otp", "profile"] as Step[]).map((s, i) => (
          <span key={s} className={cn("h-1.5 rounded-full transition-all", step === s ? "w-8 bg-gold" : i < ["phone", "otp", "profile"].indexOf(step) ? "w-4 bg-success" : "w-4 bg-track")} />
        ))}
      </div>

      {step === "phone" && (
        <form onSubmit={(e) => { e.preventDefault(); sendOtp() }} className="animate-in fade-in">
          <div className="flex items-center gap-3">
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", role === "dsa" ? "bg-gold-soft text-gold-ink" : "bg-info-soft/60 text-navy-pressed")}>
              {role === "dsa" ? <BriefcaseBusiness className="size-5" /> : <Smartphone className="size-5" />}
            </span>
            <div>
              <h2 className="text-xl font-bold sm:text-2xl">Login Or Sign Up</h2>
              <p className="text-xs text-muted-foreground sm:text-sm">
                {reason ?? (role === "dsa" ? "Access your DSA / Loan Agent partner desk." : "Enter your mobile number — we'll send you a one-time password.")}
              </p>
            </div>
          </div>

          {!lockRole && (
            <div className="mt-5">
              <div className="mb-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">Login As</div>
              <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2" role="radiogroup" aria-label="Login role">
                {ROLES.map((r) => {
                  const active = role === r.id
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setRole(r.id)}
                      className={cn(
                        "flex flex-col items-start gap-1 rounded-xl border-[1.5px] p-3 text-left transition-all",
                        active ? "border-trust-blue bg-[#f3f8ff] shadow-2xs ring-2 ring-trust-blue/15" : "border-slate-200 bg-white hover:border-slate-300",
                      )}
                    >
                      <span className={cn("inline-flex items-center gap-1.5 text-sm font-bold", active ? "text-trust-blue" : "text-navy")}>
                        <r.icon className="size-4 shrink-0" /> {r.label}
                      </span>
                      <span className="text-[11px] leading-snug text-muted-foreground">{r.hint}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <label htmlFor="login-phone" className="mt-5 mb-1.5 block text-sm font-semibold text-navy">Mobile Number</label>
          <div className={cn("flex h-12 overflow-hidden rounded-xl border-[1.5px] border-input bg-white focus-within:border-trust-blue focus-within:ring-3 focus-within:ring-trust-blue/15", shake && "animate-[shake_.4s]", err && "border-destructive")}>
            <span className="flex items-center gap-1.5 border-r bg-subtle px-3 text-sm font-semibold text-navy">+91</span>
            <input
              ref={phoneRef}
              id="login-phone"
              autoFocus
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              placeholder="98765 43210"
              value={phone}
              onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)); setErr(null) }}
              className="ff-num min-w-0 flex-1 bg-transparent px-3 text-base font-semibold tracking-wider text-navy outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400"
            />
            {isValidMobile(phone) && <CircleCheck className="mr-3 size-5 self-center text-success" />}
          </div>
          {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}

          <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
            <Checkbox checked={whatsapp} onCheckedChange={(v) => setWhatsapp(v === true)} />
            Get {role === "dsa" ? "lead & payout" : "loan"} updates on <b className="font-semibold text-[#128c4b]">WhatsApp</b>
          </label>

          <Button type="submit" disabled={busy} className="mt-6 h-12 w-full rounded-xl bg-gold text-base font-bold text-navy hover:bg-[#ffc727]">
            {busy ? <><LoaderCircle className="animate-spin" /> Sending OTP…</> : <>Get OTP <ArrowRight /></>}
          </Button>
          <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" /> By continuing you agree to FundenFlo&apos;s Terms Of Use & Privacy Policy. We never share your number without consent.
          </p>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={(e) => { e.preventDefault(); verify() }} className="animate-in fade-in">
          <button type="button" onClick={() => { setStep("phone"); setErr(null); setSms(false) }} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-navy">
            <ArrowLeft className="size-4" /> Back
          </button>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#f3f8ff] px-2.5 py-0.5 text-[11px] font-bold text-trust-blue">
            {role === "dsa" ? "DSA / Loan Agent Login" : "Loan Borrower Login"}
          </div>
          <h2 className="text-2xl font-bold">Verify Your Number</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter the 6-digit OTP sent to <b className="ff-num text-navy">{maskPhone(phone)}</b>
            <button type="button" onClick={() => { setStep("phone"); setSms(false) }} className="ml-1.5 inline-flex items-center gap-0.5 font-semibold text-trust-blue hover:underline"><PencilLine className="size-3.5" /> Edit</button>
          </p>

          {/* simulated incoming SMS (demo) */}
          <div className={cn("mt-5 overflow-hidden transition-all duration-500", sms ? "max-h-40 opacity-100" : "max-h-0 opacity-0")}>
            <div className="flex items-start gap-3 rounded-xl border border-[#c9dbf7] bg-info-soft/40 p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-gold"><MessageSquareText className="size-4" /></span>
              <div className="min-w-0 flex-1 text-sm">
                <div className="flex justify-between text-xs text-muted-foreground"><b className="text-navy">VM-FUNDFL</b><span>Now · Demo SMS</span></div>
                <p className="mt-0.5 text-navy"><b className="ff-num tracking-wider">{code}</b> is your FundenFlo login OTP. Valid for 10 minutes. Do not share it with anyone.</p>
              </div>
            </div>
            <button type="button" onClick={() => { setOtp(code); verify(code) }} className="mt-2 text-xs font-semibold text-trust-blue hover:underline">Auto-Fill From SMS</button>
          </div>

          <div className={cn("mt-5 flex justify-center sm:justify-start", shake && "animate-[shake_.4s]")}>
            <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={otp} ref={otpRef} onChange={(v) => { if (busy) return; setOtp(v); setErr(null); if (v.length === 6 && tries < MAX_TRIES) verify(v) }} autoFocus disabled={tries >= MAX_TRIES} aria-label="One-time password">
              <InputOTPGroup className="gap-1.5 sm:gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <InputOTPSlot key={i} index={i} aria-invalid={!!err} className="ff-num size-9 rounded-xl border-[1.5px] font-heading text-base font-bold text-navy first:rounded-xl last:rounded-xl data-[active=true]:border-trust-blue data-[active=true]:ring-trust-blue/20 min-[360px]:size-10 min-[360px]:text-lg sm:size-12 sm:text-xl" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          {err && <p role="alert" className="mt-3 text-sm text-destructive">{err}</p>}

          <Button type="submit" disabled={busy || otp.length < 6 || tries >= MAX_TRIES} className="mt-6 h-12 w-full rounded-xl text-base font-semibold">
            {busy ? <><LoaderCircle className="animate-spin" /> Verifying…</> : <>Verify & Continue <ArrowRight /></>}
          </Button>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {left > 0 ? (
              <>Didn&apos;t get it? Resend in <b className="ff-num text-navy">00:{String(left).padStart(2, "0")}</b></>
            ) : (
              <span className="inline-flex gap-4">
                <button type="button" onClick={() => sendOtp(true)} className="font-semibold text-trust-blue hover:underline">Resend OTP</button>
                <button type="button" onClick={() => sendOtp(true)} className="font-semibold text-[#128c4b] hover:underline">Get OTP On WhatsApp</button>
              </span>
            )}
          </div>
        </form>
      )}

      {step === "profile" && (
        <form onSubmit={(e) => { e.preventDefault(); finish() }} className="animate-in fade-in">
          <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-success-soft text-success">
            {role === "dsa" ? <Building2 className="size-6" /> : <UserRound className="size-6" />}
          </span>
          <h2 className="text-2xl font-bold">{role === "dsa" ? "Set Up Your Partner Profile" : "Almost Done!"}</h2>
          <p className="mt-1 text-sm text-muted-foreground"><CircleCheck className="mr-1 inline size-4 text-success" />{maskPhone(phone)} verified. {role === "dsa" ? "Tell us about you and your agency." : "Tell us your name to set up your account."}</p>
          <div className="mt-5 grid gap-4">
            <div>
              <label htmlFor="login-name" className="mb-1.5 block text-sm font-semibold text-navy">Full Name {role === "borrower" && "(As Per PAN)"}</label>
              <Input id="login-name" autoFocus value={name} onChange={(e) => { setName(e.target.value); setErr(null) }} placeholder={role === "dsa" ? "E.g. Aditya Sharma" : "E.g. Priya Nair"} className="h-11 rounded-xl bg-white text-base" />
            </div>

            {role === "dsa" && (
              <>
                <div>
                  <label htmlFor="login-firm" className="mb-1.5 block text-sm font-semibold text-navy">Firm / Agency Name</label>
                  <Input id="login-firm" value={firmName} onChange={(e) => { setFirmName(e.target.value); setErr(null) }} placeholder="E.g. Aditya Capital & Loan Advisory" className="h-11 rounded-xl bg-white text-base" />
                </div>
                <div>
                  <span className="mb-1.5 block text-sm font-semibold text-navy">Firm Type</span>
                  <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-3">
                    {PARTNER_KINDS.map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => setFirmKind(k.id)}
                        className={cn(
                          "rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all",
                          firmKind === k.id ? "border-trust-blue bg-[#f3f8ff] text-trust-blue" : "border-slate-200 bg-white text-navy hover:border-slate-300",
                        )}
                      >
                        {k.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-navy">Email <span className="font-normal text-muted-foreground">(Optional)</span></label>
              <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-11 rounded-xl bg-white text-base" />
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border bg-background p-3.5 text-xs leading-relaxed text-muted-foreground">
              <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" />
              <span>
                {role === "dsa"
                  ? "I authorise FundenFlo to register my partner firm, manage protected client leads and track commission payouts."
                  : "I authorise FundenFlo and its lending partners to fetch my credit report (soft check — no impact on my score) and contact me about loan offers via call, SMS, email or WhatsApp."}
              </span>
            </label>
          </div>
          {err && <p role="alert" className="mt-3 text-sm text-destructive">{err}</p>}
          <Button type="submit" className="mt-6 h-12 w-full rounded-xl bg-gold text-base font-bold text-navy hover:bg-[#ffc727]">
            {role === "dsa" ? "Enter DSA Agent Portal" : "Create Account & Continue"} <ArrowRight />
          </Button>
        </form>
      )}
    </div>
  )
}
