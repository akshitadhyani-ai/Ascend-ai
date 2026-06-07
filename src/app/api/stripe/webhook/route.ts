import { NextRequest, NextResponse } from 'next/server';

// Stripe requires raw body for signature verification
export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 });
  }

  const sig  = req.headers.get('stripe-signature');
  const body = await req.text(); // raw body needed for verification

  let event;
  try {
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });
    event = stripe.webhooks.constructEvent(body, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error('[webhook] Signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  console.log('[webhook] Event received:', event.type);

  // Handle events
  switch (event.type) {
    case 'checkout.session.completed': {
      const session  = event.data.object as { metadata?: { userId?: string; planId?: string }; customer?: string };
      const userId   = session.metadata?.userId;
      const planId   = session.metadata?.planId;
      const customerId = session.customer as string;

      if (userId && planId) {
        console.log(`[webhook] User ${userId} subscribed to ${planId}, Stripe customer: ${customerId}`);
        // TODO: Update user subscription in database
        // await prisma.user.update({ where: { clerkId: userId }, data: { plan: planId, stripeCustomerId: customerId } });
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as { customer: string };
      console.log(`[webhook] Subscription cancelled for customer ${subscription.customer}`);
      // TODO: Downgrade user to free plan
      // await prisma.user.update({ where: { stripeCustomerId: subscription.customer }, data: { plan: 'free' } });
      break;
    }

    case 'invoice.payment_failed': {
      console.log('[webhook] Payment failed');
      // TODO: notify user
      break;
    }

    default:
      console.log(`[webhook] Unhandled event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
