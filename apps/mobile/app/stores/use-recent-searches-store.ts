/*
This file is part of the Notesnook project (https://notesnook.com/)

Copyright (C) 2023 Streetwriters (Private) Limited

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MMKV } from "../common/database/mmkv";

export interface RecentSearchesStore {
  recentSearches: string[];
  addSearch: (term: string) => void;
  removeSearch: (term: string) => void;
  clearSearches: () => void;
}

const mmkvStorage = {
  setItem: (name: string, value: string) => {
    return MMKV.setItem(name, value);
  },
  getItem: (name: string) => {
    const value = MMKV.getString(name);
    return value ?? null;
  },
  removeItem: (name: string) => {
    return MMKV.removeItem(name);
  }
};

export const useRecentSearchesStore = create<RecentSearchesStore>()(
  persist(
    (set, get) => ({
      recentSearches: [],
      addSearch: (term: string) => {
        const trimmedTerm = term.trim();
        if (!trimmedTerm) return;

        set((state) => {
          // Remove if exists
          const filtered = state.recentSearches.filter(
            (t) => t.toLowerCase() !== trimmedTerm.toLowerCase()
          );

          // Add to beginning and take top 10
          return {
            recentSearches: [trimmedTerm, ...filtered].slice(0, 10)
          };
        });
      },
      removeSearch: (term: string) => {
        set((state) => ({
          recentSearches: state.recentSearches.filter((t) => t !== term)
        }));
      },
      clearSearches: () => {
        set({ recentSearches: [] });
      }
    }),
    {
      name: "recent-searches-storage",
      storage: createJSONStorage(() => mmkvStorage)
    }
  )
);
