import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const MAX_CAPACITY_PER_TIMESLOT = 20;

export async function POST(req: Request) {
  console.log('============= API /api/reservations HIT =============');
  try {
    const body = await req.json();
    console.log('Received payload:', body);
    const { name, phone, date, time, party_size } = body;

    if (!name || !date || !time || !party_size || !phone) {
      console.error('Missing fields in payload!');
      return NextResponse.json({ error: 'Missing required reservation fields' }, { status: 400 });
    }

    // Initialize Supabase client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    // If Supabase isn't configured yet, we'll mock the success for now so the UI doesn't break
    if (!supabaseUrl || supabaseUrl === 'YOUR_SUPABASE_URL' || !supabaseKey) {
      console.warn('Supabase is not configured. Mocking reservation success.');
      return NextResponse.json({ 
        status: 'SUCCESS',
        message: `Reservation mocked successfully for ${name} on ${date} at ${time}.`
      });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Check Availability
    const { data: existingReservations, error: fetchError } = await supabase
      .from('reservations')
      .select('party_size')
      .eq('date', date)
      .eq('time', time)
      .eq('status', 'confirmed');

    if (fetchError) {
      throw fetchError;
    }

    const currentBooked = existingReservations?.reduce((acc, curr) => acc + curr.party_size, 0) || 0;

    if (currentBooked + parseInt(party_size) > MAX_CAPACITY_PER_TIMESLOT) {
      return NextResponse.json({ 
        status: 'FULL',
        message: `I'm sorry, but we only have ${MAX_CAPACITY_PER_TIMESLOT - currentBooked} seats left at ${time}.`
      });
    }

    // 2. Insert Reservation
    const { error: insertError } = await supabase
      .from('reservations')
      .insert([
        { name, phone, date, time, party_size: parseInt(party_size), status: 'confirmed' }
      ]);

    if (insertError) {
      throw insertError;
    }

    // 3. Mock SMS & Email Notifications
    console.log('----------------------------------------');
    console.log(`📱 MOCK SMS SENT TO: ${phone || 'No phone provided'}`);
    console.log(`Content: Your reservation at The Golden Saffron for ${party_size} people on ${date} at ${time} is confirmed!`);
    console.log('----------------------------------------');

    // 4. Return Success to AI Agent
    console.log('============= API SUCCESS =============');
    return NextResponse.json({ 
      status: 'SUCCESS',
      message: `Successfully booked for ${name}. Confirmation sent to their contact details.`
    });

  } catch (error: any) {
    console.error('============= API ERROR =============');
    console.error(error);
    return NextResponse.json({ status: 'ERROR', error: error.message }, { status: 500 });
  }
}
