import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Posts from "../../components/posts/Posts";
import "./bookPosts.scss";

const BookPosts = () => {
  const { bookId } = useParams();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        console.log(" Fetching posts for book ID:", bookId);
        const res = await fetch(
          `http://localhost:5001/api/posts/book/${bookId}`,
          { credentials: "include" }
        );

        const data = await res.json();
        console.log(" Received posts:", data.length, "posts");
        setPosts(data);
      } catch (err) {
        console.error("Failed to fetch book posts:", err);
      }
    };

    fetchPosts();
  }, [bookId]);

  return (
    <div className="bookPosts">
      <div className="posts-wrapper">
        <h2>Posts about this book</h2>
        <Posts posts={posts} setPosts={setPosts} />
      </div>
    </div>
  );
};

export default BookPosts;
