import { RequireLogin } from "@/components/auth/require-login"
import { DsaPortal } from "@/components/dsa/dsa-portal"

export const metadata = { title: "DSA / Loan Agent Portal | FundenFlo" }

export default function DsaPage() {
  return (
    <RequireLogin requiredRole="dsa">
      <DsaPortal />
    </RequireLogin>
  )
}
