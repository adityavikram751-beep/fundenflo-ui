import Image from "next/image"
import { Mic } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageHero } from "@/components/page-hero"
import { LoanExplorer } from "@/components/loans/loan-explorer"
import { ProtectedLink } from "@/components/auth/require-login"

export const metadata = { title: "All Loans — Business & Personal | FundenFlo" }

export default function LoansPage() {
  return (
    <>
      <PageHero crumb="Loans" bgImage="/brand/loan-overview.jpg" plainPhoto eyebrow="13 Products · 50+ Lenders" title="Find The Right Loan For Every Need" sub="Business finance for MSMEs and retail loans for individuals — compare rates, limits and tenures, then check your eligibility in minutes.">
        <div className="flex w-full flex-col items-start gap-3 sm:w-auto sm:items-end">
          <div className="relative hidden aspect-[16/10] w-48 overflow-hidden rounded-2xl border border-white/15 bg-[#f5f9ff] shadow-lg md:block">
            <Image src="/brand/loans-ecosystem.jpg" alt="FundenFlo loan products" fill sizes="192px" className="object-cover" />
          </div>
          <Button asChild className="h-11 w-full rounded-xl bg-gold px-5 font-bold text-navy hover:bg-[#ffc727] sm:w-auto">
            <ProtectedLink href="/assess"><Mic /> Not Sure? Just Tell Us</ProtectedLink>
          </Button>
        </div>
      </PageHero>
      <div className="ff-container relative -mt-10 min-w-0 pb-10 sm:-mt-16">
        <LoanExplorer />
      </div>
    </>
  )
}
