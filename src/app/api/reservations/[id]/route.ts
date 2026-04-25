import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ status: 'ERROR', message: 'Supabase not configured' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    
    const { data, error } = await supabase
      .from('reservations')
      .update({
        name: body.name,
        phone: body.phone,
        date: body.date,
        time: body.time,
        party_size: parseInt(body.party_size) || 1,
        status: body.status || 'pending'
      })
      .eq('id', id)
      .select();

    if (error) {
      console.error('Supabase Update Error:', error);
      return NextResponse.json({ status: 'ERROR', message: error.message }, { status: 500 });
    }

    return NextResponse.json({ status: 'SUCCESS', data: data[0] });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ status: 'ERROR', message: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ status: 'ERROR', message: 'Supabase not configured' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    
    const { error } = await supabase
      .from('reservations')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase Delete Error:', error);
      return NextResponse.json({ status: 'ERROR', message: error.message }, { status: 500 });
    }

    return NextResponse.json({ status: 'SUCCESS' });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ status: 'ERROR', message: error.message }, { status: 500 });
  }
}
