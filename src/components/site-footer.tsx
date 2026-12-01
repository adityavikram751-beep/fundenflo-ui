import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Mail } from "lucide-react"

const SOCIAL_LINKS = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/fundenflo",
    className: "bg-[#0A66C2] text-white hover:bg-[#0958a8]",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/fundenflo",
    className: "bg-[linear-gradient(45deg,#f09433_0%,#e6683c_25%,#dc2743_50%,#cc2366_75%,#bc1888_100%)] text-white hover:brightness-110",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@Fundenflo",
    className: "bg-[#FF0000] text-white hover:bg-[#d90000]",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61589473495183",
    className: "bg-[#1877F2] text-white hover:bg-[#1465d1]",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
      </svg>
    ),
  },
]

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
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                title={s.name}
                className={`grid size-9 place-items-center rounded-xl shadow-xs transition-transform hover:-translate-y-0.5 ${s.className}`}
              >
                {s.icon}
              </a>
            ))}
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
