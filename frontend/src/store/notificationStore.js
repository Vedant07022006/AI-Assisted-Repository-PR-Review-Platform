import { create } from 'zustand';
import { notificationService } from '../services/notificationService';

const useNotificationStore = create((set) => ({
  unreadCount: 0,

  fetchUnreadCount: async () => {
    try {
      const { data } = await notificationService.getUnreadCount();
      set({ unreadCount: data.data?.unreadCount || 0 });
    } catch {
      /* ignore */
    }
  },

  setUnreadCount: (count) => set({ unreadCount: count }),
  decrementUnread: () => set((state) => ({ unreadCount: Math.max(0, state.unreadCount - 1) })),
  clearUnread: () => set({ unreadCount: 0 }),
}));

export default useNotificationStore;
