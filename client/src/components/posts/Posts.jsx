import { useState, useEffect } from "react";
import Post from "../post/Post";
import "./posts.scss";
import { useFeedPosts, useUserPosts } from "../../hooks/useApi";

const Posts = ({ posts: externalPosts, setPosts, userId }) => {
  const { data: feedPosts, isLoading: feedLoading } = useFeedPosts();
  const { data: userPosts, isLoading: userLoading } = useUserPosts(userId);
  
  const posts = externalPosts !== undefined ? externalPosts : (userId ? userPosts : feedPosts);
  const isLoading = externalPosts !== undefined ? false : (userId ? userLoading : feedLoading);

  if (isLoading) return <p>Loading posts...</p>;
  if (!posts || posts.length === 0) return <p>No posts yet.</p>;

  const handlePostDeleted = (postId) => {
    if (setPosts) {
      setPosts((prev) => prev?.filter((p) => p.id !== postId));
    }
  };

  return (
    <div className="posts">
      {posts.map((post) => (
        <Post post={post} key={post.id} onPostDeleted={handlePostDeleted} />
      ))}
    </div>
  );
};


export default Posts;