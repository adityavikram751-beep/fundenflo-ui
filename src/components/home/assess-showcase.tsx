import { ArrowRight, CircleCheck, FileCheck, Mic, ShieldCheck, Sparkles, TriangleExclamationPoint } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProtectedLink } from "@/components/auth/require-login"

/** Home-page section introducing the voice/text Smart Credit Assessment */
export function AssessShowcase() {
  return (
    <section className="relative overflow-hidden bg-navy py-14 text-white sm:py-20">
      <div className="pointer-events-none absolute -top-40 -left-40 size-[560px] rounded-full border border-white/5" />
      <div className="pointer-events-none absolute -right-32 -bottom-48 size-[520px] rounded-full bg-trust-blue/20 blur-3xl" />
      <div className="ff-container relative grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 [&>*]:min-w-0">
        <div>
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[10.5px] font-extrabold tracking-wide text-navy uppercase sm:gap-2 sm:text-xs sm:tracking-wider"><Sparkles className="size-3.5 shrink-0" /> New · Smart Credit Assessment</span>
          <h2 className="mt-5 text-2xl font-bold text-white sm:text-3xl md:text-5xl">Don&apos;t Fill Forms. <span className="text-gold">Just Tell Us.</span></h2>
          <p className="mt-4 max-w-xl text-base text-[#c9d4e3] sm:text-lg">Speak on your phone or type it the way you&apos;d explain it to your CA — loan amount, business age, turnover. Our AI builds your credit assessment, then verifies it against your balance sheets and bank statements.</p>
          <ol className="mt-8 grid gap-3">
            {[
              [Mic, "Speak Or Write", "English or Hindi — “I need a ₹50 lakh loan for a machine, my business is 6 years old…”"],
              [Sparkles, "Instant Preliminary Assessment", "Score, eligibility, matched lenders and what's holding you back."],
              [ShieldCheck, "Verify With Documents", "2 years of balance sheets + bank statements confirm what you said and add points."],
            ].map(([Icon, t, d], i) => {
              const I = Icon as React.ElementType
              return (
                <li key={i} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors hover:bg-white/[0.07]">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-gold ring-1 ring-white/10"><I className="size-5" /></span>
                  <div><div className="font-semibold">{t as string}</div><div className="text-sm text-[#b8c6e3]">{d as string}</div></div>
                </li>
              )
            })}
          </ol>
          <Button asChild className="mt-7 h-12 w-full rounded-xl bg-gold px-6 text-base font-bold text-navy shadow-[0_10px_24px_rgb(253_185_1/0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#ffc727] sm:mt-8 sm:w-auto"><ProtectedLink href="/assess"><Mic className="size-5" /> Try It Now — It&apos;s Free</ProtectedLink></Button>
        </div>

        {/* mock product UI */}
        <div className="relative mx-auto grid w-full max-w-[540px] min-w-0 gap-4">
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/[0.07] p-4 shadow-xl backdrop-blur sm:p-6">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-gold text-navy sm:size-12">
                <span className="absolute inset-0 animate-ping rounded-full bg-gold/25" />
                <Mic className="relative size-4 sm:size-5" />
              </span>
              <div className="flex h-7 items-end gap-0.5 sm:h-8 sm:gap-1" aria-hidden>
                {[40, 75, 55, 95, 60, 85, 45, 70, 35, 80, 50, 65].map((h, i) => (
                  <i key={i} className="w-1 animate-[wave_1s_ease-in-out_infinite] rounded-full bg-gold/80 sm:w-1.5" style={{ height: `${h}%`, animationDelay: `${i * 0.08}s` }} />
                ))}
              </div>
              <span className="ml-auto shrink-0 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#c9d4e3]">Listening · English</span>
            </div>
            <p className="mt-4 rounded-2xl rounded-tl-sm bg-white p-3.5 text-sm leading-relaxed text-navy shadow-xs sm:p-4 sm:text-[15px]">
              “I need a <mark className="rounded bg-gold-soft px-1 font-semibold text-navy">50 lakh loan</mark> for a new machine. My business is <mark className="rounded bg-gold-soft px-1 font-semibold text-navy">6 years old</mark>, <mark className="rounded bg-gold-soft px-1 font-semibold text-navy">turnover 3 crore</mark>, profit 25 lakh…”
            </p>
            <div className="mt-3.5 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
              {["Loan ₹50 L", "Machinery loan", "6 yrs vintage", "Turnover ₹3 Cr", "Profit ₹25 L"].map((c) => (
                <span key={c} className="inline-flex items-center gap-1 rounded-full bg-success/20 px-2.5 py-1 text-[11px] font-semibold text-[#9be3b8] sm:text-xs"><CircleCheck className="size-3.5 shrink-0" /> {c}</span>
              ))}
            </div>
          </div>

          <div className="relative w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-4 text-navy shadow-2xl sm:p-6">
            <span className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#1d4e9e,#fdb901,#128c4b)]" />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span className="text-sm font-bold text-navy sm:text-base">Credit Assessment</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-bold text-success"><ShieldCheck className="size-3 shrink-0" /> Document-Verified</span>
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-[#f6faff] px-4 py-3 sm:gap-5">
              <div><div className="text-[11px] font-medium text-muted-foreground">Self-Declared</div><div className="ff-num font-heading text-2xl font-bold text-slate-400 sm:text-3xl">795</div></div>
              <ArrowRight className="mb-1.5 size-5 text-gold-deep sm:mb-2" />
              <div><div className="text-[11px] font-medium text-muted-foreground">Verified</div><div className="ff-num font-heading text-3xl font-bold text-navy sm:text-4xl">852</div></div>
              <span className="ff-num mb-1.5 ml-auto rounded-full bg-gold px-2.5 py-0.5 text-xs font-extrabold text-navy shadow-2xs sm:mb-2 sm:text-sm">+57</span>
            </div>
            <div className="mt-3.5 grid gap-2 text-xs sm:mt-4">
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50/60 px-3 py-2"><FileCheck className="size-4 shrink-0 text-success" /> <span className="min-w-0 flex-1">Turnover matches balance sheet</span> <b className="shrink-0 text-success">+12</b></div>
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50/60 px-3 py-2"><FileCheck className="size-4 shrink-0 text-success" /> <span className="min-w-0 flex-1">Revenue growth 16% YoY</span> <b className="shrink-0 text-success">+6</b></div>
              <div className="flex items-center gap-2 rounded-xl bg-amber-50/70 px-3 py-2"><TriangleExclamationPoint className="size-4 shrink-0 text-warning" /> <span className="min-w-0 flex-1">1 undisclosed EMI found</span> <b className="shrink-0 text-destructive">−8</b></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
