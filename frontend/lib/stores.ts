import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthState = {
  loggedIn: boolean;
  userEmail: string | null;
  isAdmin: boolean;
  // 백엔드에 로그인 상태를 물어봤는지 나타냅니다.
  checked: boolean;
  login: (email: string, isAdmin: boolean) => void;
  logout: () => void;
  setChecked: () => void;
};

// 로그인 상태는 백엔드 승인 응답을 받은 뒤에만 켭니다. 새로고침하면 백엔드에 다시 확인합니다.
export const useAuthStore = create<AuthState>()((set) => ({
  loggedIn: false,
  userEmail: null,
  isAdmin: false,
  checked: false,
  login: (email, isAdmin) => set({ loggedIn: true, userEmail: email, isAdmin }),
  logout: () => set({ loggedIn: false, userEmail: null, isAdmin: false }),
  setChecked: () => set({ checked: true }),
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
