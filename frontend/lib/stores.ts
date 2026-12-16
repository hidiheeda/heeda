import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthState = {
  loggedIn: boolean;
  userEmail: string | null;
  login: (email: string) => void;
  logout: () => void;
};

// 로그인 상태는 백엔드 승인 응답을 받은 뒤에만 켭니다. 새로고침하면 사라집니다.
export const useAuthStore = create<AuthState>()((set) => ({
  loggedIn: false,
  userEmail: null,
  login: (email) => set({ loggedIn: true, userEmail: email }),
  logout: () => set({ loggedIn: false, userEmail: null }),
}));

type TitanicState = {
  hasPreprocessResult: boolean;
  setHasPreprocessResult: (hasPreprocessResult: boolean) => void;
};

// 전처리 결과가 화면에 있는지 목차에 알려 줍니다.
export const useTitanicStore = create<TitanicState>()((set) => ({
  hasPreprocessResult: false,
  setHasPreprocessResult: (hasPreprocessResult) => set({ hasPreprocessResult }),
}));

type BookmarkState = {
  bookmarked: boolean;
  toggle: () => void;
};

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set) => ({
      bookmarked: false,
      toggle: () => set((state) => ({ bookmarked: !state.bookmarked })),
    }),
    { name: "heeda_admin_bookmarked" },
  ),
);
