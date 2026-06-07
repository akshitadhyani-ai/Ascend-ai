import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { action, planId, userId, userEmail, successUrl, cancelUrl, customerId, returnUrl } =
      await req.json() as {
        action:      'checkout' | 'portal';
        planId?:     string;
        userId?:     string;
        userEmail?:  string;
        successUrl?: string;
        cancelUrl?:  string;
        customerId?: string;
        returnUrl?:  string;
      };

    // Guard: Stripe must be configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { success: false, error: 'Stripe is not configured. Add STRIPE_SECRET_KEY to your environment.' },
        { status: 503 },
      );
    }

    const { createCheckoutSession, createPortalSession } = await import('@/lib/stripe');

    if (action === 'checkout') {
      if (!planId || !userId || !userEmail || !successUrl || !cancelUrl) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields for checkout' },
          { status: 400 },
        );
      }
      const url = await createCheckoutSession({
        userId, userEmail,
        planId: planId as 'pro',
        successUrl,
        cancelUrl,
      });
      return NextResponse.json({ success: true, data: { url } });
    }

    if (action === 'portal') {
      if (!customerId || !returnUrl) {
        return NextResponse.json(
          { success: false, error: 'Missing customerId or returnUrl' },
          { status: 400 },
        );
      }
      const url = await createPortalSession(customerId, returnUrl);
      return NextResponse.json({ success: true, data: { url } });
    }

    return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });

  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Stripe error';
    console.error('[/api/stripe]', err);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
