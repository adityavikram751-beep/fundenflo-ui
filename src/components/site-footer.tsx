import Image from "next/image"
import Link from "next/link"
import { Mail } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="no-print relative mt-12 overflow-hidden bg-navy text-sm text-[#b4c2d8] sm:mt-16">
      <div className="h-1 w-full bg-[linear-gradient(90deg,#1d4e9e_0%,#fdb901_50%,#1d4e9e_100%)]" />
      <div className="ff-container grid min-w-0 gap-8 py-9 sm:grid-cols-2 sm:gap-10 sm:py-14 lg:grid-cols-[1.35fr_1fr_1fr_1.05fr]">
        {/* Brand column */}
        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
          <Image src="/brand/logo-white.png" alt="FundenFlo" width={160} height={36} className="mb-4 h-9 w-[160px]" />
          <p className="max-w-sm leading-relaxed text-[#b9c6dc]">
            A clearer path to capital. Loan advisory for MSMEs, businesses and individuals across a network of 50+ banks & NBFCs.
          </p>
          <div className="mt-4">
            <a
              href="mailto:grow@fundenflo.com"
              className="inline-flex max-w-full items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold normal-case text-white transition-colors hover:border-gold/50 hover:text-gold"
            >
              <Mail className="size-3.5 shrink-0 text-gold" />
              <span className="truncate">grow@fundenflo.com</span>
            </a>
          </div>
        </div>

        {/* Mobile side-by-side loan columns (stacks cleanly below 340px); desktop grid cells */}
        <div className="grid min-w-0 grid-cols-1 gap-6 min-[340px]:grid-cols-2 sm:contents">
          <div className="min-w-0">
            <h4 className="mb-3 text-xs font-bold tracking-wider text-gold uppercase">Business / MSME</h4>
            <div className="grid gap-1">
              {[["Business Loan", "business"], ["Loan Against Property", "lap"], ["OD / CC Limit", "od"], ["Machinery Loan", "machinery"], ["Bill Discounting", "bill"]].map(([t, id]) => (
                <Link key={id} href={`/loans/${id}`} className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">{t}</Link>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <h4 className="mb-3 text-xs font-bold tracking-wider text-gold uppercase">Individuals</h4>
            <div className="grid gap-1">
              {[["Home Loan", "home"], ["Personal Loan", "personal"], ["Auto Loan", "auto"], ["Education Loan", "education"], ["Professional Loan", "professional"]].map(([t, id]) => (
                <Link key={id} href={`/loans/${id}`} className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">{t}</Link>
              ))}
            </div>
          </div>
        </div>

        {/* Company & Tools — compact 2-col on mobile so every phone size fits comfortably */}
        <div className="min-w-0">
          <h4 className="mb-3 text-xs font-bold tracking-wider text-gold uppercase">Company & Tools</h4>
          <div className="grid grid-cols-1 gap-x-4 gap-y-1 min-[340px]:grid-cols-2 sm:grid-cols-1">
            <Link href="/apply" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">Check My Score</Link>
            <Link href="/assess" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">Smart Credit Assessment</Link>
            <Link href="/loans" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">Compare Loans</Link>
            <Link href="/about" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">About Us</Link>
            <Link href="/contact" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">Contact Us</Link>
            <Link href="/tools" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">EMI Calculator</Link>
            <Link href="/tools#eligibility" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">Eligibility Calculator</Link>
            <Link href="/dashboard" className="truncate py-1 text-sm text-[#c7d3e6] transition-colors hover:text-white">My Dashboard</Link>
            <Link href="/login?role=dsa" className="truncate py-1 text-sm font-medium text-gold transition-colors hover:text-white">DSA / Agent Login</Link>
            <Link href="/dsa" className="truncate py-1 text-sm font-medium text-gold transition-colors hover:text-white">DSA Partner Portal</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#071324]/70">
        <div className="ff-container flex flex-col items-center justify-between gap-2 py-4 text-center text-xs text-[#9db0ce] sm:flex-row sm:text-left">
          <span>© FundenFlo. All rights reserved.</span>
          <span>Demo build — scores and offers are illustrative, not a loan sanction.</span>
        </div>
      </div>
    </footer>
  )
}
