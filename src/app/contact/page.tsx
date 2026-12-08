import { ArrowRight, Clock, Mail, MessageCircle, Mic, Sparkles } from "lucide-react"
import { PageHero } from "@/components/page-hero"
import { Card, CardContent } from "@/components/ui/card"
import { ContactForm } from "@/components/contact-form"
import { ProtectedLink } from "@/components/auth/require-login"

export const metadata = { title: "Contact Us | FundenFlo" }

export default function ContactPage() {
  return (
    <>
      <PageHero crumb="Contact Us" eyebrow="Get In Touch" title="Talk To A FundenFlo Advisor" sub="Share your requirement and we'll call you back — or chat with Flo, our AI assistant, any time." bgImage="/brand/contact-poster.jpg" videoSrc="/videos/contact-bg.mp4" plainPhoto />
      <div className="ff-container relative -mt-12 grid items-start gap-6 pb-12 sm:-mt-16 lg:grid-cols-[1.25fr_0.75fr] [&>*]:min-w-0">
        <ContactForm />
        <div className="grid gap-4">
          <Card className="overflow-hidden border-slate-200/90 shadow-[0_14px_34px_-14px_rgb(10_25_47/0.1)]">
            <div className="flex items-center border-b border-slate-100 bg-[#f8fbff] px-5 py-3.5">
              <span className="text-xs font-bold tracking-wider text-navy uppercase">Direct Support</span>
            </div>
            <CardContent className="grid gap-4 pt-5">
              <a href="mailto:grow@fundenflo.com" className="group flex items-start gap-3.5 rounded-xl p-2 -mx-2 transition-colors hover:bg-subtle">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-soft/70 text-navy-pressed"><Mail className="size-5" /></span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-navy">Email Us</div>
                  <div className="truncate text-sm normal-case text-trust-blue group-hover:underline">grow@fundenflo.com</div>
                </div>
              </a>
              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-ink"><Clock className="size-5" /></span>
                <div>
                  <div className="text-sm font-semibold text-navy">Advisor Hours</div>
                  <div className="text-sm text-muted-foreground">Mon–Sat · 9:30 AM – 7:00 PM</div>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-success-soft text-success"><MessageCircle className="size-5" /></span>
                <div>
                  <div className="text-sm font-semibold text-navy">Chat 24×7 With Flo</div>
                  <div className="text-sm text-muted-foreground">Instant answers — bottom-right of every page</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-0 bg-[linear-gradient(135deg,#0a192f_0%,#14315f_100%)] text-white shadow-[0_18px_40px_-14px_rgb(10_25_47/0.45)]">
            <CardContent className="grid gap-3.5 p-6">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
                <Mic className="size-3.5" /> Faster Than A Form
              </div>
              <h3 className="font-heading text-lg font-bold text-white">Try Voice Credit Assessment</h3>
              <p className="text-sm leading-relaxed text-[#c9d4e3]">Speak your requirement in English or Hindi and get an instant credit readiness check — no waiting for a callback.</p>
              <ProtectedLink href="/assess" className="mt-1 inline-flex w-fit items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-bold text-navy transition-colors hover:bg-[#ffc727]">
                <Sparkles className="size-4" /> Start Smart Assessment <ArrowRight className="size-4" />
              </ProtectedLink>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
