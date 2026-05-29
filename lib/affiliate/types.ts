export type AffiliateStatus = "pending" | "active" | "rejected" | "suspended" | "inactive";
export type CommissionStatus = "pending" | "approved" | "rejected" | "cancelled" | "paid";

export interface SessionUser {
  id: string;
  email: string;
  role: "customer" | "affiliate" | "admin";
  first_name: string | null;
  last_name: string | null;
}

export interface AffiliateProfile {
  id: string;
  user_id: string;
  affiliate_code: string;
  slug: string;
  first_name: string;
  last_name: string;
  display_name: string;
  email: string;
  status: AffiliateStatus;
  main_channel: string;
  social_url: string | null;
  website_url: string | null;
  target_audience: string | null;
  country: string;
  payout_method: string | null;
  payout_email: string | null;
  iban: string | null;
  notes: string | null;
  commission_rate: string | number | null;
  level_2_commission_rate: string | number | null;
  referred_by_affiliate_id: string | null;
  created_at: string;
  approved_at: string | null;
}
