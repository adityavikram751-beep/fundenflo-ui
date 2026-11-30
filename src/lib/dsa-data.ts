import type { PartnerKind, User } from "./store"

export type LeadBucket = "offered" | "active" | "closed"
export type LeadUrgency = "Immediately" | "Within A Month" | "Just Exploring"
export type ClientStage = "Documents Pending" | "Pre-Screened" | "Health Score" | "Lender Matches" | "Submitted" | "Sanctioned" | "Disbursed"

export interface DsaLeadActivity {
  id: string
  type: "Call" | "WhatsApp" | "Note" | "System"
  note: string
  at: string
}

export interface DsaLead {
  id: string
  ref: string
  bucket: LeadBucket
  borrower: string
  business?: string
  phone: string
  revealed: boolean
  revealedReason?: string
  category: string
  amount: number
  tenureMonths: number
  city: string
  urgency: LeadUrgency
  bestTime: string
  statusLabel: string
  respondBy?: string
  callBy?: string
  protectedUntil?: string
  source: string
  purposeNote: string
  activities: DsaLeadActivity[]
}

export interface DsaClientCase {
  id: string
  ref: string
  client: string
  business?: string
  phone: string
  category: string
  amount: number
  lender?: string
  stage: ClientStage
  progressPct: number
  updatedAt: string
}

export interface DsaFollowUp {
  id: string
  leadRef: string
  borrower: string
  phone: string
  task: string
  dueLabel: string
  overdue?: boolean
  status: "Open" | "Done" | "Cancelled"
  assignee: string
}

export interface DsaReferral {
  id: string
  borrower: string
  phone: string
  status: string
  consent: "Consent Given" | "Pending"
  protectedUntil: string
  referredOn: string
}

export interface DsaPayout {
  id: string
  ref: string
  borrower: string
  lender: string
  loanAmount: number
  gross: number
  tds: number
  net: number
  status: "Paid" | "Approved" | "Pending"
  paidOn?: string
  utr?: string
}

export interface DsaMember {
  id: string
  name: string
  phone: string
  role: "Owner" | "Team Member"
  status: "Active" | "Suspended"
  since: string
}

export interface DsaState {
  firmName: string
  firmKind: PartnerKind
  level: "New" | "Active" | "Strategic"
  kycStatus: "Verified" | "Pending" | "Not Started"
  joinedOn: string
  membershipNo: string
  firmCode: string
  agentCode: string
  pan: string
  gstin: string
  bankAccount: string
  ifsc: string
  holderName: string
  pausedLeads: boolean
  maxOpenLeads: number
  workingHours: string
  states: string
  pincodes: string
  languages: string[]
  leads: DsaLead[]
  clients: DsaClientCase[]
  followUps: DsaFollowUp[]
  referrals: DsaReferral[]
  payouts: DsaPayout[]
  team: DsaMember[]
}

export function createInitialDsaState(user?: User | null): DsaState {
  const ownerName = user?.name || "Aditya Sharma"
  const first = ownerName.split(" ")[0]
  const firmName = user?.firmName || `${first} Capital & Loan Advisory`
  const firmKind = user?.firmKind || "dsa"

  return {
    firmName,
    firmKind,
    level: "Active",
    kycStatus: "Verified",
    joinedOn: "14 Aug 2025",
    membershipNo: firmKind === "ca" ? "518294" : "FF-DSA-2084",
    firmCode: `FF${first.slice(0, 3).toUpperCase()}88`,
    agentCode: `AG${first.slice(0, 3).toUpperCase()}01`,
    pan: "ABCDE1234F",
    gstin: "27ABCDE1234F1Z5",
    bankAccount: "XXXX XXXX 4821",
    ifsc: "HDFC0001420",
    holderName: firmName,
    pausedLeads: false,
    maxOpenLeads: 25,
    workingHours: "09:30 AM – 07:00 PM",
    states: "Maharashtra, Gujarat, Delhi NCR",
    pincodes: "400001, 411001, 380015, 110001",
    languages: ["English", "Hindi", "Marathi"],
    leads: [
      {
        id: "ld-1",
        ref: "LD-4902",
        bucket: "offered",
        borrower: "Rohan Deshmukh",
        business: "Deshmukh Precision Works",
        phone: "9823411209",
        revealed: false,
        category: "Machinery Loan",
        amount: 4500000,
        tenureMonths: 60,
        city: "Pune",
        urgency: "Immediately",
        bestTime: "11:00 AM – 2:00 PM",
        statusLabel: "Offer Waiting",
        respondBy: "2h 15m left",
        protectedUntil: "30 Jan 2027",
        source: "FundenFlo Lead Routing",
        purposeNote: "Needs CNC lathe expansion for auto OEM supply order; 5 yrs GST + ITR available.",
        activities: [
          { id: "a1", type: "System", note: "Lead matched to your service area (Pune · 411001)", at: "Today, 9:40 AM" },
        ],
      },
      {
        id: "ld-2",
        ref: "LD-4895",
        bucket: "offered",
        borrower: "Sneha Kulkarni",
        phone: "9890123456",
        revealed: false,
        category: "Home Loan",
        amount: 6500000,
        tenureMonths: 240,
        city: "Mumbai",
        urgency: "Within A Month",
        bestTime: "4:00 PM – 7:00 PM",
        statusLabel: "Offer Waiting",
        respondBy: "4h 30m left",
        source: "Web Form",
        purposeNote: "Salaried at IT firm, looking for ready-to-move 2BHK in Thane.",
        activities: [
          { id: "a2", type: "System", note: "Offer sent to your desk", at: "Today, 8:55 AM" },
        ],
      },
      {
        id: "ld-3",
        ref: "LD-4871",
        bucket: "active",
        borrower: "Vikram Patel",
        business: "Patel Agro Packaging",
        phone: "9724098112",
        revealed: true,
        revealedReason: "Initial eligibility call",
        category: "Business Loan",
        amount: 2500000,
        tenureMonths: 36,
        city: "Ahmedabad",
        urgency: "Immediately",
        bestTime: "10:30 AM – 1:00 PM",
        statusLabel: "First Contact Due",
        callBy: "Due in 45m",
        protectedUntil: "15 Jan 2027",
        source: "Partner Referral",
        purposeNote: "Requires working capital ahead of festive season dispatch.",
        activities: [
          { id: "a3", type: "System", note: "Lead accepted by Aditya", at: "Yesterday, 5:10 PM" },
          { id: "a4", type: "WhatsApp", note: "Sent document checklist (12m bank statement + GST)", at: "Yesterday, 5:22 PM" },
        ],
      },
      {
        id: "ld-4",
        ref: "LD-4848",
        bucket: "active",
        borrower: "Meera Nair",
        business: "Nair Dental Clinic",
        phone: "9845098765",
        revealed: true,
        revealedReason: "Confirming bank statement upload",
        category: "Professional Loan",
        amount: 1800000,
        tenureMonths: 48,
        city: "Bengaluru",
        urgency: "Within A Month",
        bestTime: "6:00 PM – 8:00 PM",
        statusLabel: "In Progress",
        protectedUntil: "10 Jan 2027",
        source: "Partner Referral",
        purposeNote: "Clinic equipment upgrade + interior fit-out.",
        activities: [
          { id: "a5", type: "Call", note: "Connected · Promised to upload 2-yr ITR tonight", at: "2 days ago" },
        ],
      },
      {
        id: "ld-5",
        ref: "LD-4799",
        bucket: "closed",
        borrower: "Suresh Verma",
        business: "Verma Steel Traders",
        phone: "9811203948",
        revealed: true,
        category: "OD / CC Limit",
        amount: 5000000,
        tenureMonths: 12,
        city: "Delhi",
        urgency: "Immediately",
        bestTime: "11:00 AM – 3:00 PM",
        statusLabel: "Won · Disbursed",
        protectedUntil: "28 Dec 2026",
        source: "Partner Referral",
        purposeNote: "CC limit sanctioned via Private Bank A.",
        activities: [
          { id: "a6", type: "System", note: "Disbursal verified · Commission credited", at: "Last week" },
        ],
      },
    ],
    clients: [
      {
        id: "cl-1",
        ref: "FF-CASE-904",
        client: "Vikram Patel",
        business: "Patel Agro Packaging",
        phone: "9724098112",
        category: "Business Loan",
        amount: 2500000,
        lender: "Tata Capital",
        stage: "Health Score",
        progressPct: 68,
        updatedAt: "Today, 10:05 AM",
      },
      {
        id: "cl-2",
        ref: "FF-CASE-889",
        client: "Meera Nair",
        business: "Nair Dental Clinic",
        phone: "9845098765",
        category: "Professional Loan",
        amount: 1800000,
        lender: "HDFC Bank",
        stage: "Documents Pending",
        progressPct: 45,
        updatedAt: "Yesterday",
      },
      {
        id: "cl-3",
        ref: "FF-CASE-861",
        client: "Suresh Verma",
        business: "Verma Steel Traders",
        phone: "9811203948",
        category: "OD / CC Limit",
        amount: 5000000,
        lender: "ICICI Bank",
        stage: "Disbursed",
        progressPct: 100,
        updatedAt: "24 Nov 2026",
      },
    ],
    followUps: [
      {
        id: "fu-1",
        leadRef: "LD-4871",
        borrower: "Vikram Patel",
        phone: "9724098112",
        task: "Collect 12-month bank statement PDF & GST 3B",
        dueLabel: "Today · 12:30 PM",
        overdue: true,
        status: "Open",
        assignee: ownerName,
      },
      {
        id: "fu-2",
        leadRef: "LD-4848",
        borrower: "Meera Nair",
        phone: "9845098765",
        task: "Follow up on co-applicant PAN consent OTP",
        dueLabel: "Today · 6:00 PM",
        status: "Open",
        assignee: ownerName,
      },
      {
        id: "fu-3",
        leadRef: "LD-4902",
        borrower: "Rohan Deshmukh",
        phone: "9823411209",
        task: "Confirm machinery proforma invoice value",
        dueLabel: "Tomorrow · 11:00 AM",
        status: "Open",
        assignee: "Team Member",
      },
    ],
    referrals: [
      {
        id: "rf-1",
        borrower: "Vikram Patel",
        phone: "9724098112",
        status: "Converted To Case",
        consent: "Consent Given",
        protectedUntil: "15 Jan 2027",
        referredOn: "19 Nov 2026",
      },
      {
        id: "rf-2",
        borrower: "Arjun Malhotra",
        phone: "9871234509",
        status: "Consent Link Sent",
        consent: "Pending",
        protectedUntil: "28 Dec 2026",
        referredOn: "28 Nov 2026",
      },
    ],
    payouts: [
      {
        id: "pay-1",
        ref: "PO-2026-114",
        borrower: "Verma Steel Traders",
        lender: "ICICI Bank",
        loanAmount: 5000000,
        gross: 62500,
        tds: 3125,
        net: 59375,
        status: "Paid",
        paidOn: "25 Nov 2026",
        utr: "ICICN6329104481",
      },
      {
        id: "pay-2",
        ref: "PO-2026-129",
        borrower: "Kothari Logistics Pvt Ltd",
        lender: "Axis Bank",
        loanAmount: 3500000,
        gross: 42000,
        tds: 2100,
        net: 39900,
        status: "Approved",
      },
      {
        id: "pay-3",
        ref: "PO-2026-133",
        borrower: "Ananya Garments",
        lender: "Bajaj Finserv",
        loanAmount: 2000000,
        gross: 24000,
        tds: 1200,
        net: 22800,
        status: "Pending",
      },
    ],
    team: [
      {
        id: "tm-1",
        name: ownerName,
        phone: user?.phone || "9876543210",
        role: "Owner",
        status: "Active",
        since: "Aug 2025",
      },
      {
        id: "tm-2",
        name: "Karan Joshi",
        phone: "9820112233",
        role: "Team Member",
        status: "Active",
        since: "Jan 2026",
      },
    ],
  }
}
