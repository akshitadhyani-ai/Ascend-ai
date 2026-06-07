import Stripe from 'stripe';

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
    _stripe = new Stripe(key, { apiVersion: '2024-06-20' });
  }
  return _stripe;
}

// Plan configuration
export const PLANS = {
  free: {
    name:              'Free',
    priceId:           null,
    price:             0,
    currency:          'INR',
    features:          ['5 AI generations / month', 'ATS score checker', 'JD matching', 'PDF export', '1 saved resume'],
    limits: {
      aiGenerations:   5,
      savedResumes:    1,
      atsAnalyses:     10,
    },
  },
  pro: {
    name:              'Pro',
    priceId:           process.env.STRIPE_PRO_PRICE_ID ?? '',
    price:             499,
    currency:          'INR',
    features:          ['Unlimited AI generations', 'Advanced ATS analysis', 'Unlimited JD matching', 'Unlimited PDF exports', 'Unlimited saved resumes', 'Priority support'],
    limits: {
      aiGenerations:   -1,   // unlimited
      savedResumes:    -1,
      atsAnalyses:     -1,
    },
  },
} as const;

export type PlanId = keyof typeof PLANS;

export function getPlan(planId: string): (typeof PLANS)[PlanId] {
  return PLANS[planId as PlanId] ?? PLANS.free;
}

// Create Stripe checkout session
export async function createCheckoutSession(params: {
  userId:     string;
  userEmail:  string;
  planId:     PlanId;
  successUrl: string;
  cancelUrl:  string;
}): Promise<string> {
  const stripe = getStripe();
  const plan = PLANS[params.planId];
  if (!plan.priceId) throw new Error('No priceId for plan: ' + params.planId);

  const session = await stripe.checkout.sessions.create({
    mode:                'subscription',
    payment_method_types: ['card'],
    customer_email:      params.userEmail,
    line_items:          [{ price: plan.priceId, quantity: 1 }],
    success_url:         params.successUrl + '?session_id={CHECKOUT_SESSION_ID}',
    cancel_url:          params.cancelUrl,
    metadata:            { userId: params.userId, planId: params.planId },
  });

  return session.url!;
}

// Create billing portal session
export async function createPortalSession(customerId: string, returnUrl: string): Promise<string> {
  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer:   customerId,
    return_url: returnUrl,
  });
  return session.url;
}
