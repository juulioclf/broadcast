import { create } from "zustand";
import { Connection } from "@/types";

interface AppState {
  selectedConnection: Connection | null;
  setSelectedConnection: (connection: Connection | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedConnection: null,
  setSelectedConnection: (connection) =>
    set({ selectedConnection: connection }),
}));
