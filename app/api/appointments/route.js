import { NextResponse } from 'next/server';
import { database } from '../../lib/database';
import { availableTime, slotsForDate, validDate } from '../../lib/booking-config';
import { isSlotTaken } from '../../lib/booking-slot';
import { getSlotSettings } from '../../lib/site-content';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const date = new URL(request.url).searchParams.get('date');
  if (!validDate(date)) return NextResponse.json({ message: 'Choose a date within the next 90 days.' }, { status: 400 });
  try {
    const db = await database();
    const settings = await getSlotSettings(db);
    const slots = slotsForDate(settings, date);
    const bookings = await db.collection('bookings').find({ date }).toArray();
    const booked = new Set(bookings.filter(isSlotTaken).map(booking => booking.timeSlot));
    return NextResponse.json({
      slots,
      bookedSlots: slots.filter(slot => booked.has(slot) || !availableTime(date, slot, slots)),
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Appointment availability is temporarily unavailable.' }, { status: 503 });
  }
}
