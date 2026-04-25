import { createClient } from '@supabase/supabase-js';
import ReservationTable from '@/components/ReservationTable';

// Since this is a server component, we can fetch directly from Supabase on render.
export const revalidate = 0; // Disable caching to always show latest reservations

export default async function AdminReservationsPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let reservations: any[] = [];
  let errorMsg = null;

  if (!supabaseUrl || supabaseUrl === 'YOUR_SUPABASE_URL' || !supabaseKey) {
    errorMsg = "Supabase is not configured yet. Please update your .env.local file with your Supabase URL and Anon Key.";
  } else {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .order('date', { ascending: true })
        .order('time', { ascending: true });
        
      if (error) throw error;
      reservations = data || [];
    } catch (e: any) {
      errorMsg = `Failed to fetch reservations: ${e.message}`;
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8 font-inter">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10">
          <h1 className="text-4xl font-outfit font-bold text-amber-500 mb-2">Reservations Dashboard</h1>
          <p className="text-slate-400">Monitor all incoming bookings from the AI Concierge.</p>
        </header>

        {errorMsg ? (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-8">
            {errorMsg}
          </div>
        ) : (
          <ReservationTable initialReservations={reservations} />
        )}
      </div>
    </div>
  );
}
