import { create } from "zustand";

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  setNotifications: (items) =>
    set({
      notifications: items,
      unreadCount: items.filter((n) => !n.readAt).length,
    }),
  markAsRead: (id) => {
    const next = get().notifications.map((n) =>
      n.id === id ? { ...n, readAt: new Date().toISOString() } : n,
    );
    set({
      notifications: next,
      unreadCount: next.filter((n) => !n.readAt).length,
    });
  },
}));
