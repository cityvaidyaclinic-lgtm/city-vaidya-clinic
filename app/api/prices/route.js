import { NextResponse } from 'next/server';
import { getPrices } from '../../lib/site-content';
import { dummyPaymentEnabled } from '../../lib/razorpay';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const prices = await getPrices();
    return NextResponse.json({ ...prices, dummyPayment: dummyPaymentEnabled() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Prices unavailable.' }, { status: 503 });
  }
}
