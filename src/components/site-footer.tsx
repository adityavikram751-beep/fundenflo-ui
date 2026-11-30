import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Mail } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="no-print relative mt-14 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,#173970_0%,#0a192f_52%,#06101f_100%)] text-sm text-[#b4c2d8] sm:mt-20">
      <div className="h-1 w-full bg-[linear-gradient(90deg,#1d4e9e_0%,#fdb901_50%,#1d4e9e_100%)]" />
      <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-trust-blue/20 blur-3xl" />

      <div className="ff-container relative grid min-w-0 gap-5 py-9 sm:grid-cols-2 sm:gap-8 sm:py-14 lg:grid-cols-[1.35fr_1fr_1fr_1.1fr] lg:gap-10">
        {/* Brand card */}
        <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xs sm:col-span-2 lg:col-span-1 lg:border-0 lg:bg-transparent lg:p-0">
          <Image src="/brand/logo-white.png" alt="FundenFlo" width={160} height={36} className="mb-3.5 h-9 w-[160px]" />
          <p className="max-w-sm text-[13px] leading-relaxed text-[#c2cfe4] sm:text-sm">
            A clearer path to capital. Loan advisory for MSMEs, businesses and individuals across a network of 50+ banks & NBFCs.
          </p>
          <div className="mt-4">
            <a
              href="mailto:grow@fundenflo.com"
              className="group inline-flex max-w-full items-center gap-2 rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs font-semibold normal-case text-white shadow-2xs transition-all hover:border-gold/60 hover:bg-white/[0.12] hover:text-gold"
            >
              <Mail className="size-3.5 shrink-0 text-gold" />
              <span className="truncate">grow@fundenflo.com</span>
              <ArrowUpRight className="size-3.5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </a>
          </div>
        </div>

        {/* Business & Individuals — framed cards on mobile, seamless columns on desktop */}
        <div className="grid min-w-0 grid-cols-1 gap-3.5 min-[340px]:grid-cols-2 sm:contents">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-gold uppercase">
              <span className="size-1.5 rounded-full bg-gold" /> Business / MSME
            </h4>
            <div className="grid gap-1">
              {[["Business Loan", "business"], ["Loan Against Property", "lap"], ["OD / CC Limit", "od"], ["Machinery Loan", "machinery"], ["Bill Discounting", "bill"]].map(([t, id]) => (
                <Link key={id} href={`/loans/${id}`} className="truncate rounded-lg py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">{t}</Link>
              ))}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-gold uppercase">
              <span className="size-1.5 rounded-full bg-gold" /> Individuals
            </h4>
            <div className="grid gap-1">
              {[["Home Loan", "home"], ["Personal Loan", "personal"], ["Auto Loan", "auto"], ["Education Loan", "education"], ["Professional Loan", "professional"]].map(([t, id]) => (
                <Link key={id} href={`/loans/${id}`} className="truncate rounded-lg py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">{t}</Link>
              ))}
            </div>
          </div>
        </div>

        {/* Company & Tools */}
        <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
          <h4 className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-gold uppercase">
            <span className="size-1.5 rounded-full bg-gold" /> Company & Tools
          </h4>
          <div className="grid grid-cols-1 gap-x-4 gap-y-1 min-[340px]:grid-cols-2 sm:grid-cols-1">
            <Link href="/apply" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">Check My Score</Link>
            <Link href="/assess" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">Smart Credit Assessment</Link>
            <Link href="/loans" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">Compare Loans</Link>
            <Link href="/about" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">About Us</Link>
            <Link href="/contact" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">Contact Us</Link>
            <Link href="/tools" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">EMI Calculator</Link>
            <Link href="/tools#eligibility" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">Eligibility Calculator</Link>
            <Link href="/dashboard" className="truncate py-1 text-[13px] text-[#cad6e8] transition-colors hover:text-white sm:text-sm">My Dashboard</Link>
            <Link href="/login?role=dsa" className="truncate py-1 text-[13px] font-semibold text-gold transition-colors hover:text-white sm:text-sm">DSA / Agent Login</Link>
            <Link href="/dsa" className="truncate py-1 text-[13px] font-semibold text-gold transition-colors hover:text-white sm:text-sm">DSA Partner Portal</Link>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-[#050d1a]/80">
        <div className="ff-container flex flex-col items-center justify-between gap-2 py-4 text-center text-xs text-[#9cb0ce] sm:flex-row sm:text-left">
          <span>© FundenFlo. All rights reserved.</span>
          <span>Demo build — scores and offers are illustrative, not a loan sanction.</span>
        </div>
      </div>
    </footer>
  )
}
