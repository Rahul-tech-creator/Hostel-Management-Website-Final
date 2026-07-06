import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save } from 'lucide-react';
import { Room } from '@/types';
import { useStore } from '@/store/useStore';

interface RoomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomToEdit?: Room | null;
}

export const RoomFormModal = ({ isOpen, onClose, roomToEdit }: RoomFormModalProps) => {
  const { addRoom, updateRoom, floors } = useStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    number: '',
    floor: floors[0] || 'Ground',
    capacity: 4
  });

  useEffect(() => {
    if (roomToEdit) {
      setFormData({
        number: roomToEdit.number,
        floor: roomToEdit.floor,
        capacity: roomToEdit.capacity
      });
    } else {
      setFormData({
        number: '',
        floor: floors[0] || 'Ground',
        capacity: 4
      });
    }
  }, [roomToEdit, isOpen, floors]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (roomToEdit) {
        await updateRoom(roomToEdit.id, formData);
      } else {
        await addRoom({ ...formData, occupants: [] });
      }
      onClose();
    } catch (error) {
      // Error is handled in store
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center px-4 pt-4 pb-20 sm:p-0">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 transition-opacity bg-slate-900/60 backdrop-blur-sm" 
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg p-6 overflow-hidden text-left align-bottom transition-all transform bg-white shadow-2xl rounded-2xl sm:my-8 sm:align-middle"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900">
              {roomToEdit ? 'Edit Room' : 'Add New Room'}
            </h3>
            <button 
              onClick={onClose}
              className="p-2 transition-colors rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-1 text-sm font-bold text-slate-700">Room Number</label>
              <input 
                type="text" 
                required
                value={formData.number}
                onChange={e => setFormData({...formData, number: e.target.value})}
                className="w-full px-4 py-2.5 font-medium border rounded-xl bg-slate-50 border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50" 
              />
            </div>
            
            <div>
              <label className="block mb-1 text-sm font-bold text-slate-700">Floor</label>
              <select 
                value={formData.floor}
                onChange={e => setFormData({...formData, floor: e.target.value})}
                className="w-full px-4 py-2.5 font-medium border rounded-xl bg-slate-50 border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              >
                {floors.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-sm font-bold text-slate-700">Capacity</label>
              <input 
                type="number" 
                min="1"
                max="10"
                required
                value={formData.capacity}
                onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
                className="w-full px-4 py-2.5 font-medium border rounded-xl bg-slate-50 border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50" 
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-slate-100">
              <button 
                type="button" 
                onClick={onClose}
                className="px-5 py-2.5 font-bold transition-colors rounded-xl text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 font-bold text-white transition-all bg-brand-600 rounded-xl hover:bg-brand-700 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 rounded-full border-white/30 border-t-white animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {roomToEdit ? 'Save Changes' : 'Create Room'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
