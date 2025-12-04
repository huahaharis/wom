
export interface PostState {
  posts: any[];
  loading: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
}