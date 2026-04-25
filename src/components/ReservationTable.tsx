'use client';

import { useState } from 'react';
import { Pencil, Trash2, X, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Reservation = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  date: string;
  time: string;
  party_size: number;
  status: string;
  created_at: string;
};

export default function ReservationTable({ initialReservations }: { initialReservations: Reservation[] }) {
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [editingRes, setEditingRes] = useState<Reservation | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this reservation?")) return;
    
    setIsDeleting(id);
    try {
      const res = await fetch(`/api/reservations/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setReservations(reservations.filter(r => r.id !== id));
      } else {
        alert("Failed to delete reservation.");
      }
    } catch (error) {
      console.error(error);
      alert("Error deleting reservation.");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRes) return;

    setIsSaving(true);
    try {
      const res = await fetch(`/api/reservations/${editingRes.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingRes)
      });
      
      if (res.ok) {
        const data = await res.json();
        setReservations(reservations.map(r => r.id === editingRes.id ? data.data : r));
        setEditingRes(null);
      } else {
        alert("Failed to update reservation.");
      }
    } catch (error) {
      console.error(error);
      alert("Error updating reservation.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/50 text-slate-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Date & Time</th>
                <th className="p-4 font-medium">Customer Info</th>
                <th className="p-4 font-medium">Party Size</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Booked At</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No reservations found. Ask Prafful to book a table!
                  </td>
                </tr>
              ) : (
                reservations.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-amber-50">{res.date}</div>
                      <div className="text-amber-500/80 text-sm">{res.time}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-white">{res.name}</div>
                      <div className="text-slate-400 text-sm">{res.phone}</div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center justify-center bg-slate-800 text-slate-300 rounded-lg px-3 py-1 font-semibold border border-white/10">
                        {res.party_size}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        res.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                        res.status === 'cancelled' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        'bg-slate-800 text-slate-400 border border-white/10'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${res.status === 'confirmed' ? 'bg-emerald-400' : res.status === 'cancelled' ? 'bg-red-400' : 'bg-slate-500'}`}></span>
                        {res.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {res.created_at ? res.created_at.replace('T', ' ').substring(0, 16) : 'N/A'}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setEditingRes(res)}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-white/5"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(res.id)}
                          disabled={isDeleting === res.id}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors border border-red-500/10 disabled:opacity-50"
                        >
                          {isDeleting === res.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {editingRes && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-white/10 rounded-3xl p-6 w-full max-w-md shadow-2xl relative"
            >
              <button 
                onClick={() => setEditingRes(null)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
              
              <h2 className="text-2xl font-outfit font-bold text-amber-500 mb-6">Edit Reservation</h2>
              
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Customer Name</label>
                  <input 
                    type="text" 
                    value={editingRes.name} 
                    onChange={e => setEditingRes({...editingRes, name: e.target.value})}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50"
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Date</label>
                    <input 
                      type="date" 
                      value={editingRes.date} 
                      onChange={e => setEditingRes({...editingRes, date: e.target.value})}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Time</label>
                    <input 
                      type="text" 
                      value={editingRes.time} 
                      onChange={e => setEditingRes({...editingRes, time: e.target.value})}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Phone</label>
                    <input 
                      type="text" 
                      value={editingRes.phone} 
                      onChange={e => setEditingRes({...editingRes, phone: e.target.value})}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Party Size</label>
                    <input 
                      type="number" 
                      min="1"
                      value={editingRes.party_size} 
                      onChange={e => setEditingRes({...editingRes, party_size: parseInt(e.target.value)})}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Status</label>
                  <select 
                    value={editingRes.status} 
                    onChange={e => setEditingRes({...editingRes, status: e.target.value})}
                    className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 appearance-none"
                  >
                    <option value="pending">Pending (AI Booked)</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={isSaving}
                    className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
