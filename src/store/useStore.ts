import { create } from 'zustand';
import { Student, Room, Activity, Settings, AppNotification } from '@/types';
import { supabase } from '@/utils/supabase';
import toast from 'react-hot-toast';

interface AppState {
  floors: string[];
  rooms: Room[];
  students: Student[];
  activities: Activity[];
  settings: Settings;
  notifications: AppNotification[];
  searchQuery: string;
  isLoading: boolean;

  // Actions
  setSearchQuery: (query: string) => void;
  fetchInitialData: () => Promise<void>;
  addStudent: (student: Omit<Student, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateStudent: (id: string, updates: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  addRoom: (room: Omit<Room, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateRoom: (id: string, updates: Partial<Room>) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  logActivity: (activity: Omit<Activity, 'id' | 'timestamp' | 'created_at'>) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
  updateNotificationPrefs: (prefs: Partial<Settings['notificationPrefs']>) => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
}

const INITIAL_FLOORS = ['Ground', 'First', 'Second', 'Third', 'Fourth'];

export const useStore = create<AppState>((set, get) => ({
  floors: INITIAL_FLOORS,
  rooms: [],
  students: [],
  activities: [],
  notifications: [],
  searchQuery: '',
  isLoading: false,
  settings: {
    hostelName: 'Premium Hub',
    adminName: 'Admin User',
    supportEmail: 'support@hostel.os',
    notificationPrefs: {
      fee: true,
      vacancy: true,
      reports: true,
      system: true,
    },
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  fetchInitialData: async () => {
    set({ isLoading: true });
    try {
      const [
        { data: roomsData, error: roomsError },
        { data: studentsData, error: studentsError },
        { data: activitiesData, error: activitiesError },
        { data: notificationsData, error: notificationsError },
      ] = await Promise.all([
        supabase.from('rooms').select('*').order('number'),
        supabase.from('students').select('*').order('name'),
        supabase.from('activities').select('*').order('timestamp', { ascending: false }).limit(20),
        supabase.from('notifications').select('*').order('timestamp', { ascending: false }).limit(20),
      ]);

      if (roomsError) throw roomsError;
      if (studentsError) throw studentsError;
      if (activitiesError) throw activitiesError;
      if (notificationsError) throw notificationsError;

      // Map occupants for rooms based on student room_id
      const safeRooms = (roomsData as any[]) || [];
      const safeStudents = (studentsData as any[]) || [];
      const safeActivities = (activitiesData as any[]) || [];
      const safeNotifications = (notificationsData as any[]) || [];

      const roomsWithOccupants = safeRooms.map(room => {
        const occupants = safeStudents
          .filter(s => s.room_id === room.id)
          .map(s => s.id);

        return {
          id: room.id,
          number: room.number,
          floor: room.floor,
          capacity: room.capacity,
          occupants
        };
      });

      const camelCaseStudents = safeStudents.map(s => ({
        id: s.id,
        name: s.name,
        phone: s.phone,
        course: s.course,
        college: s.college,
        roomId: s.room_id,
        floor: s.floor,
        govtId: s.govt_id,
        avatar: s.avatar,
        guardianName: s.guardian_name,
        emergencyContact: s.emergency_contact,
        feeTotal: Number(s.fee_total),
        feePaid: Number(s.fee_paid),
        joinedAt: s.joined_at,
        feeStatus: s.fee_status,
        status: s.status
      }));

      const camelCaseActivities = safeActivities.map(a => ({
        id: a.id,
        type: a.type,
        title: a.title,
        desc: a.desc_text,
        timestamp: a.timestamp
      }));

      const camelCaseNotifications = safeNotifications.map(n => ({
        id: n.id,
        title: n.title,
        message: n.message,
        isRead: n.is_read,
        timestamp: n.timestamp
      }));

      set({
        rooms: roomsWithOccupants,
        students: camelCaseStudents as Student[],
        activities: camelCaseActivities as Activity[],
        notifications: camelCaseNotifications as AppNotification[],
      });
    } catch (error) {
      console.error('Error fetching initial data:', error);
      toast.error('Failed to load data from database');
    } finally {
      set({ isLoading: false });
    }
  },

  addStudent: async (student) => {
    try {
      const dbStudent = {
        id: crypto.randomUUID(), // Assuming we generate ID here or let DB do it. We'll do it here so we have it.
        name: student.name,
        phone: student.phone,
        course: student.course,
        college: student.college,
        room_id: student.roomId,
        floor: student.floor,
        govt_id: student.govtId,
        avatar: student.avatar,
        guardian_name: student.guardianName,
        emergency_contact: student.emergencyContact,
        fee_total: student.feeTotal,
        fee_paid: student.feePaid,
        fee_status: student.feeStatus,
        status: student.status
      };

      const { error } = await supabase.from('students').insert([dbStudent]).select().single();

      if (error) throw error;

      await get().fetchInitialData();
      toast.success('Student added successfully');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to add student');
      throw error;
    }
  },

  updateStudent: async (id, updates) => {
    try {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
      if (updates.course !== undefined) dbUpdates.course = updates.course;
      if (updates.college !== undefined) dbUpdates.college = updates.college;
      if (updates.roomId !== undefined) dbUpdates.room_id = updates.roomId;
      if (updates.floor !== undefined) dbUpdates.floor = updates.floor;
      if (updates.govtId !== undefined) dbUpdates.govt_id = updates.govtId;
      if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar;
      if (updates.guardianName !== undefined) dbUpdates.guardian_name = updates.guardianName;
      if (updates.emergencyContact !== undefined) dbUpdates.emergency_contact = updates.emergencyContact;
      if (updates.feeTotal !== undefined) dbUpdates.fee_total = updates.feeTotal;
      if (updates.feePaid !== undefined) dbUpdates.fee_paid = updates.feePaid;
      if (updates.feeStatus !== undefined) dbUpdates.fee_status = updates.feeStatus;
      if (updates.status !== undefined) dbUpdates.status = updates.status;

      const { error } = await supabase.from('students').update(dbUpdates).eq('id', id);
      if (error) throw error;

      await get().fetchInitialData();
      toast.success('Student updated successfully');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to update student');
      throw error;
    }
  },

  deleteStudent: async (id) => {
    try {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw error;

      await get().fetchInitialData();
      toast.success('Student deleted successfully');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to delete student');
      throw error;
    }
  },

  addRoom: async (room) => {
    try {
      const dbRoom = {
        id: crypto.randomUUID(),
        number: room.number,
        floor: room.floor,
        capacity: room.capacity
      };
      const { error } = await supabase.from('rooms').insert([dbRoom]);
      if (error) throw error;

      await get().fetchInitialData();
      toast.success('Room added successfully');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to add room');
      throw error;
    }
  },

  updateRoom: async (id, updates) => {
    try {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.number !== undefined) dbUpdates.number = updates.number;
      if (updates.floor !== undefined) dbUpdates.floor = updates.floor;
      if (updates.capacity !== undefined) dbUpdates.capacity = updates.capacity;

      const { error } = await supabase.from('rooms').update(dbUpdates).eq('id', id);
      if (error) throw error;

      await get().fetchInitialData();
      toast.success('Room updated successfully');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to update room');
      throw error;
    }
  },

  deleteRoom: async (id) => {
    try {
      const { error } = await supabase.from('rooms').delete().eq('id', id);
      if (error) throw error;

      await get().fetchInitialData();
      toast.success('Room deleted successfully');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to delete room');
      throw error;
    }
  },

  logActivity: async (activity) => {
    try {
      const { error } = await supabase.from('activities').insert([{
        type: activity.type,
        title: activity.title,
        desc_text: activity.desc
      }]);
      if (error) throw error;

      await get().fetchInitialData();
    } catch (error) {
      console.error('Failed to log activity', error);
    }
  },

  markNotificationAsRead: async (id) => {
    try {
      const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
      if (error) throw error;

      await get().fetchInitialData();
    } catch (error) {
      console.error('Failed to mark notification as read', error);
    }
  },

  clearAllNotifications: async () => {
    try {
      const { error } = await supabase.from('notifications').delete().neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
      if (error) throw error;

      await get().fetchInitialData();
    } catch (error) {
      console.error('Failed to clear notifications', error);
    }
  },

  updateNotificationPrefs: async (prefs) => {
    try {
      const newPrefs = { ...get().settings.notificationPrefs, ...prefs };
      const newSettings = { ...get().settings, notificationPrefs: newPrefs };
      set({ settings: newSettings });
      // In a real app we'd save settings to DB here if user-specific settings exist
    } catch (error) {
      console.error('Failed to update prefs', error);
    }
  },

  updateSettings: async (updates) => {
    try {
      const newSettings = { ...get().settings, ...updates };
      set({ settings: newSettings });
      // In a real app we'd save settings to DB here if user-specific settings exist
    } catch (error) {
      console.error('Failed to update settings', error);
    }
  },
}));
