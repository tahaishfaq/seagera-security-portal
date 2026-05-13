import { create } from "zustand";

const now = () => new Date().toISOString();

/** Demo rows until notifications are loaded from the API. */
const seedNotifications = () => [
  {
    id: "seed-welcome",
    title: "Welcome to Seagera Security",
    body: "Notifications for tickets, bookings, and system updates will appear here.",
    readAt: null,
    createdAt: now(),
  },
  {
    id: "seed-sample",
    title: "Sample alert",
    body: "This is a placeholder entry so you can try the panel and mark-as-read.",
    readAt: null,
    createdAt: now(),
  },
];

function countUnread(items) {
  return items.filter((n) => !n.readAt).length;
}

export const useNotificationStore = create((set, get) => ({
  notifications: seedNotifications(),
  unreadCount: countUnread(seedNotifications()),
  setNotifications: (items) =>
    set({
      notifications: items,
      unreadCount: countUnread(items),
    }),
  markAsRead: (id) => {
    const next = get().notifications.map((n) =>
      n.id === id ? { ...n, readAt: n.readAt ?? now() } : n,
    );
    set({
      notifications: next,
      unreadCount: countUnread(next),
    });
  },
  markAllRead: () => {
    const t = now();
    const next = get().notifications.map((n) => ({ ...n, readAt: n.readAt ?? t }));
    set({
      notifications: next,
      unreadCount: 0,
    });
  },
}));
