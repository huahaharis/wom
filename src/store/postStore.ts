import { create } from "zustand";
import api from "../api/axiosClient";
import { PostState } from "../type";

export const usePostStore = create<PostState>((set) => ({
  posts: [],
  loading: false,
  error: null,

  fetchPosts: async () => {
    try {
      set({ loading: true, error: null });

      const res = await api.get("/search.php?s=");

      const meals = res.data?.meals ?? [];

      set({ posts: meals.slice(0, 20) });
    } catch (err: any) {
      set({ error: "Failed to fetch posts" });
    } finally {
      set({ loading: false });
    }
  },
}));
