import { create } from "zustand";

export const useUiStore = create((set) => ({
  sidebarOpen: true,
  activeModule: null,
  themeMode: "system",
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setActiveModule: (id) => set({ activeModule: id }),
  setThemeMode: (mode) => set({ themeMode: mode }),
}));
