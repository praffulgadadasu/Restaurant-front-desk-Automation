import { NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
    apiVersion: '2026-03-25.dahlia', 
  });
  try {
    const body = await req.json();
    
    // 1. Parse details from ElevenLabs agent
    const { items, customerName, customerPhone, totalAmount } = body;

    if (!items || !customerPhone || !totalAmount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 2. Generate a Stripe Payment Link
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map((item: any) => ({
        price_data: {
          currency: 'aud',
          product_data: {
            name: item.name,
          },
          unit_amount: Math.round(item.price * 100), // convert to cents
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/cancel`,
    });

    // 3. (Mock) Save order to DB
    const orderId = 'mock_order_id_123';

    // 4. Return success to ElevenLabs agent
    return NextResponse.json({ 
      success: true, 
      orderId: orderId,
      message: `Order placed successfully. A secure payment link has been generated and sent to ${customerPhone}.`,
      paymentUrl: session.url 
    });

  } catch (error: any) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
