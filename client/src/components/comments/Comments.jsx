import { useContext, useEffect, useState } from "react";
import "./comments.scss";
import { AuthContext } from "../../context/authContext";
import ProfilePic from "../../assets/default-avatar.png";

const Comments = ({ postId }) => {
  const { currentUser } = useContext(AuthContext);

  const [comments, setComments] = useState([]);
  const [desc, setDesc] = useState("");

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await fetch(
          `http://localhost:5001/api/comments/${postId}`,
          { credentials: "include" }
        );
        const data = await res.json();
        setComments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchComments();
  }, [postId]);

  const handleSend = async () => {
    if (!desc) return;

    try {
      const res = await fetch("http://localhost:5001/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          postId,
          content: desc,
        }),
      });

      const newComment = await res.json();

      setComments((prev) => [...prev, newComment]);
      setDesc("");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="comments">
      <div className="write">
        <img src={currentUser.profilePic || ProfilePic} alt="" />
        <input
          type="text"
          placeholder="write a comment"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        <button onClick={handleSend}>Send</button>
      </div>

      {comments.map((comment) => (
        <div className="comment" key={comment.id}>
          <img src={comment.creator.profilePic || ProfilePic} alt="" />
          <div className="info">
            <span>{comment.creator.name}</span>
            <p>{comment.content}</p>
          </div>
          <span className="date">
            {new Date(comment.createdAt).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

export default Comments;
