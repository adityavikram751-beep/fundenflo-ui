import Image from "next/image"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

function HeroAnimatedBg({ crumb }: { crumb: string }) {
  const c = crumb.toLowerCase()
  if (c.includes("assess")) {
    return (
      <div className="pointer-events-none absolute right-6 bottom-6 hidden items-end gap-1.5 opacity-25 sm:flex" aria-hidden="true">
        {[38, 64, 48, 82, 56, 72, 42].map((h, i) => (
          <span
            key={i}
            className="w-2 rounded-full bg-gold"
            style={{ height: `${h}px`, animation: `wave ${1.2 + i * 0.15}s ease-in-out infinite` }}
          />
        ))}
      </div>
    )
  }
  if (c.includes("apply") || c.includes("score") || c.includes("result")) {
    return (
      <div className="pointer-events-none absolute -right-10 -bottom-12 hidden size-56 items-center justify-center opacity-20 sm:flex" aria-hidden="true">
        <div className="size-full animate-[spin_24s_linear_infinite] rounded-full border-2 border-dashed border-gold" />
        <div className="absolute size-36 animate-pulse rounded-full border border-white/40" />
      </div>
    )
  }
  if (c.includes("tool") || c.includes("emi")) {
    return (
      <div className="pointer-events-none absolute right-8 bottom-6 hidden items-end gap-2 opacity-20 sm:flex" aria-hidden="true">
        {[28, 46, 62, 40, 74].map((h, i) => (
          <span key={i} className="w-3 animate-pulse rounded-t-md bg-white" style={{ height: `${h}px`, animationDelay: `${i * 180}ms` }} />
        ))}
      </div>
    )
  }
  return (
    <div className="pointer-events-none absolute -top-24 -right-24 hidden size-80 items-center justify-center opacity-20 sm:flex" aria-hidden="true">
      <div className="size-full animate-[spin_32s_linear_infinite] rounded-full border border-dashed border-gold/70" />
      <div className="absolute size-52 animate-pulse rounded-full border border-white/30" />
    </div>
  )
}

function defaultHeroBg(crumb: string): string {
  const c = crumb.toLowerCase()
  if (c.includes("assess")) return "/brand/assess-smart-bg.jpg"
  if (c.includes("personal") || c.includes("education") || c.includes("professional")) return "/brand/assess-smart-bg.jpg"
  if (c.includes("machinery") || c.includes("auto") || c.includes("tool") || c.includes("emi") || c === "loans") return "/brand/tools-hero-bg.jpg"
  if (c.includes("business") || c.includes("property") || c.includes("home") || c.includes("od") || c.includes("bill") || c.includes("letter") || c.includes("commercial") || c.includes("securities") || c.includes("loan")) return "/brand/about-hero-bg.jpg"
  if (c.includes("about")) return "/brand/about-hero-bg.jpg"
  if (c.includes("contact")) return "/brand/contact-support-bg.jpg"
  if (c.includes("apply") || c.includes("score") || c.includes("result")) return "/brand/tools-hero-bg.jpg"
  return "/brand/about-hero-bg.jpg"
}

/** Navy page header used on inner pages; content below overlaps it via -mt */
export function PageHero({ eyebrow, title, sub, crumb, bgImage, videoSrc, children, plainPhoto = false, flipBackground = false }: { eyebrow?: string; title: string; sub?: string; crumb: string; bgImage?: string; videoSrc?: string; children?: React.ReactNode; plainPhoto?: boolean; flipBackground?: boolean }) {
  const heroImg = bgImage ?? defaultHeroBg(crumb)
  return (
    <section className="ff-navy-grad relative overflow-hidden pt-6 pb-16 text-white sm:pt-9 sm:pb-24">
      {heroImg && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <Image
            src={heroImg}
            alt=""
            fill
            priority
            sizes="100vw"
            className={`${plainPhoto ? "object-cover object-center" : "object-cover object-center opacity-95 will-change-transform animate-[assessPan_7s_ease-in-out_infinite_alternate]"} ${flipBackground ? "scale-x-[-1] lg:object-cover lg:object-[center_10%]" : ""}`}
          />
          {videoSrc && (
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={heroImg}
              aria-hidden="true"
              tabIndex={-1}
              className={`absolute inset-0 size-full object-cover motion-reduce:hidden ${flipBackground ? "scale-x-[-1] lg:object-cover lg:object-[center_10%]" : ""}`}
            >
              <source src={videoSrc} type="video/mp4" />
            </video>
          )}
          <div className="absolute inset-0 bg-[linear-gradient(95deg,rgba(10,25,47,0.82)_0%,rgba(10,25,47,0.45)_48%,rgba(10,25,47,0.12)_100%)]" />
          {/* Soft AI voice-wave glow & light-sweep */}
          {!plainPhoto && <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_48%,rgba(168,85,247,0.26),rgba(56,189,248,0.18),transparent_60%)] animate-pulse" />}
          {!plainPhoto && <div className="absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(56,189,248,0.18),rgba(253,185,1,0.12),transparent)] animate-[heroSweep_4.2s_ease-in-out_infinite]" />}
        </div>
      )}
      {!plainPhoto && <div className="pointer-events-none absolute -top-28 -left-24 size-80 animate-pulse rounded-full bg-trust-blue/30 blur-3xl" />}
      {!plainPhoto && <div className="pointer-events-none absolute -bottom-24 right-10 size-72 animate-pulse rounded-full bg-gold/15 blur-3xl" />}
      {!plainPhoto && <HeroAnimatedBg crumb={crumb} />}
      <div className="ff-container relative">
        <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-[#9fb0d0]" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-white">Home</Link> <ChevronRight className="size-3" /> <span className="text-[#c9d4e3]">{crumb}</span>
        </nav>
        {eyebrow && <span className="mb-3 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider text-gold uppercase">{eyebrow}</span>}
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl leading-tight font-bold text-white sm:text-3xl md:text-4xl">{title}</h1>
            {sub && <p className="mt-2 text-sm leading-relaxed text-[#c9d4e3] sm:text-base">{sub}</p>}
          </div>
          {children}
        </div>
      </div>
    </section>
  )
}
