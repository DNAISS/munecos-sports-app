import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  // In a real application, you would:
  // 1. Verify the Stripe signature from the headers
  // 2. Parse the event body
  // 3. Handle the event (e.g., update order status in Firestore)

  console.log('Stripe webhook received.');

  const body = await req.json();
  console.log('Event type:', body.type);

  // Return a 200 response to acknowledge receipt of the event
  return NextResponse.json({ received: true }, { status: 200 });
}
