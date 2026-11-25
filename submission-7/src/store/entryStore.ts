import { create } from "zustand";
import type { LearningEntry } from "../types/LearningEntry";

interface EntryStore {
  entries: LearningEntry[];
  setEntries: (entries: LearningEntry[]) => void;
}

export const useEntryStore = create<EntryStore>((set) => ({
  entries: [],
  setEntries: (entries) => set({ entries }),
}));
