import { useQuery } from "@tanstack/react-query";

export const useFollowers = (userId) => {
  return useQuery({
    queryKey: ["followers", userId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}/followers`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch followers");
      return res.json();
    },
    enabled: !!userId,
  });
};

export const useFollowing = (userId) => {
  return useQuery({
    queryKey: ["following", userId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}/following`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch following");
      return res.json();
    },
    enabled: !!userId,
  });
};

export const useUser = (userId) => {
  return useQuery({
    queryKey: ["user", userId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json();
    },
    enabled: !!userId,
  });
};

export const useFeedPosts = () => {
  return useQuery({
    queryKey: ["posts", "feed"],
    queryFn: async () => {
      const res = await fetch("/api/posts/feed", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch feed");
      return res.json();
    },
  });
};

export const useUserPosts = (userId) => {
  return useQuery({
    queryKey: ["posts", userId],
    queryFn: async () => {
      const res = await fetch(`/api/posts/user/${userId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch user posts");
      return res.json();
    },
    enabled: !!userId,
  });
};

export const useReadList = (userId, status) => {
  return useQuery({
    queryKey: ["readList", userId, status],
    queryFn: async () => {
      const query = status && status !== "ALL" ? `?status=${status}` : "";
      const res = await fetch(`/api/readList/${userId}/${query}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch read list");
      const data = await res.json();
      return Array.isArray(data) ? data : data?.data ?? [];
    },
    enabled: !!userId,
  });
};

export const useStories = () => {
  return useQuery({
    queryKey: ["stories", "feed"],
    queryFn: async () => {
      const res = await fetch("/api/stories/feed", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch stories");
      return res.json();
    },
  });
};

export const useIsFollowing = (profileId) => {
  return useQuery({
    queryKey: ["isFollowing", profileId],
    queryFn: async () => {
      const res = await fetch(`/api/users/${profileId}/is-following`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to check following status");
      return res.json();
    },
    enabled: !!profileId,
  });
};
