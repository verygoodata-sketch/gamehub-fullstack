import { create } from "zustand";
import { token, message } from "../api/client";
import { me, favorites } from "../api/users";
import type { User } from "../types";
import { useFavoritesStore } from "./favorites";
interface State {
  ready: boolean;
  user: User | null;
  error: string;
  notice: string;
  restore: () => Promise<void>;
  logout: () => void;
  tell: (text: string) => void;
}
let timer: number;
export const useSession = create<State>((set) => ({
  ready: false,
  user: null,
  error: "",
  notice: "",
  async restore() {
    const owner = token();
    if (!owner) {
      set({ ready: true });
      return;
    }
    set({ ready: false, error: "" });
    try {
      const [user, ids] = await Promise.all([me(), favorites()]);
      if (owner === token()) {
        useFavoritesStore.setState({ ids });
        set({ ready: true, user });
      }
    } catch (e) {
      if (owner === token()) set({ ready: true, error: message(e) });
    }
  },
  logout() {
    sessionStorage.removeItem("gh.jwt");
    useFavoritesStore.setState({ ids: [] });
    set({ ready: true, user: null, error: "" });
  },
  tell(notice) {
    clearTimeout(timer);
    set({ notice });
    timer = window.setTimeout(() => set({ notice: "" }), 3000);
  },
}));
if (typeof window !== "undefined")
  window.addEventListener("session-ended", () => {
    const s = useSession.getState();
    s.logout();
    s.tell("Сессия истекла. Войдите снова");
  });
