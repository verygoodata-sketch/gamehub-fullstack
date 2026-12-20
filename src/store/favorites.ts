import { create } from "zustand";
import { save, remove } from "../api/users";
import { token } from "../api/client";
interface Favorites {
  ids: number[];
  busy: boolean;
  has: (id: number) => boolean;
  add: (id: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
  clear: () => Promise<void>;
}
export const useFavoritesStore = create<Favorites>((set, get) => {
  async function change(run: () => Promise<number[]>) {
    const owner = token();
    set({ busy: true });
    try {
      const ids = await run();
      if (owner === token()) set({ ids });
    } finally {
      set({ busy: false });
    }
  }
  return {
    ids: [],
    busy: false,
    has: (id) => get().ids.includes(id),
    add: (id) => change(() => save(id)),
    remove: (id) => change(() => remove(id)),
    clear: () => change(() => remove()),
  };
});
