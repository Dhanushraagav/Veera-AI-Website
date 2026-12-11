export type WebsiteRoute =
  | 'home'
  | 'download'
  | 'support'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reset-password'
  | 'account';

export type ContributionPresetAmount = 30 | 60 | 100 | 250 | 500;

export type PaymentMode = 'test' | 'live';

export type ContributionStatus =
  | 'created'
  | 'paid'
  | 'failed'
  | 'partially_refunded'
  | 'refunded';

export type ContributionPhase =
  | 'idle'
  | 'creating_order'
  | 'checkout_open'
  | 'verifying'
  | 'confirmed'
  | 'pending_capture'
  | 'delayed'
  | 'cancelled'
  | 'failed';

export interface CreateContributionRequest {
  amount_paise: number;
  payment_mode: PaymentMode;
}

export interface CreateContributionResponse {
  contribution_id: string;
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
  name?: string;
  description?: string;
  mode?: PaymentMode | string;
}

export interface VerifyContributionRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  payment_mode?: PaymentMode;
}

export interface VerifyContributionResponse {
  status?: string;
  verified?: boolean;
  contribution_id?: string;
  message?: string;
}

export interface ProfileSummary {
  id: string;
  fullName: string | null;
  createdAt: string | null;
}

export interface ContributionSummary {
  id: string;
  amountPaise: number;
  amountInr: number;
  currency: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  status: ContributionStatus | string;
  paymentMethod: string | null;
  paymentMode: PaymentMode;
  amountRefundedPaise: number;
  amountRefundedInr: number;
  netAmountPaise: number;
  netAmountInr: number;
  paidAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  displayDate: string | null;
  maskedPaymentRef: string | null;
}

export interface ContributionAccountData {
  profile: ProfileSummary | null;
  paymentMode: PaymentMode;
  contributions: ContributionSummary[];
  contributionError: string | null;
  totalVerifiedPaise: number;
  totalVerifiedInr: number;
  successfulCount: number;
  errors: string[];
}
