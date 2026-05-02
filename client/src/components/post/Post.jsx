import "./post.scss";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import FavoriteOutlinedIcon from "@mui/icons-material/FavoriteOutlined";
import TextsmsOutlinedIcon from "@mui/icons-material/TextsmsOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { Link } from "react-router-dom";
import Comments from "../comments/Comments";
import { useState, useContext, useRef, useEffect } from "react";
import ProfilePic from "../../assets/default-avatar.png";
import { AuthContext } from "../../context/authContext";

const Post = ({ post, onPostDeleted }) => {
  if (!post || !post.creator) return null;
  
  const { currentUser } = useContext(AuthContext);
  const [commentOpen, setCommentOpen] = useState(false);
  const [likes, setLikes] = useState(post.likesIndex);
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const dropdownRef = useRef(null);
  const isOwnPost = currentUser && post.createdBy === currentUser.id;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLike = async () => {
    try {
      const res = await fetch(
        `http://localhost:5001/api/posts/${post.id}/like`,
        {
          method: "PUT",
          credentials: "include",
        }
      );

      const data = await res.json();
      setLikes(data.likesIndex);
      setIsLiked(data.isLiked);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await fetch(`http://localhost:5001/api/posts/${post.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        onPostDeleted?.(post.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setDropdownOpen(false);
  };

  const handleSave = async () => {
    try {
      const res = await fetch(`http://localhost:5001/api/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: editedContent }),
      });
      if (res.ok) {
        post.content = editedContent;
        setIsEditing(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="post">
      <div className="container">
        <div className="user">
          <div className="userInfo">
            <img src={post.creator.profilePic || ProfilePic} alt="" />
            <div className="details">
              <Link
                to={`/profile/${post.createdBy}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <span className="name">{post.creator.name}</span>
              </Link>
              <span className="date">
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          {isOwnPost && (
            <div className="more-menu" ref={dropdownRef}>
              <MoreHorizIcon
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{ cursor: "pointer" }}
              />
              {dropdownOpen && (
                <div className="dropdown-menu">
                  <div className="menu-item" onClick={handleEdit}>
                    Edit
                  </div>
                  <div className="menu-item" onClick={handleDelete}>
                    Delete
                  </div>
                </div>
              )}
            </div>
          )}
          {!isOwnPost && <MoreHorizIcon />}
        </div>

        <div className="content">
          {isEditing ? (
            <div className="edit-section">
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
              />
              <div className="edit-actions">
                <button onClick={handleSave}>Save</button>
                <button onClick={() => setIsEditing(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <>
              {post.content && <p>{post.content}</p>}
              {post.imgUrl && <img src={post.imgUrl} alt="" />}
            </>
          )}
        </div>

        {post.book && (
          <Link 
            to={`/books/${post.book.googleId}`} 
            className="book-reference"
            style={{ textDecoration: "none" }}
          >
            References <strong>{post.book.title}</strong>
          </Link>
        )}


        <div className="info">
          <div className="item" onClick={handleLike}>
            {isLiked ? (
              <FavoriteOutlinedIcon style={{ color: '#e74c3c' }} />
            ) : (
              <FavoriteBorderOutlinedIcon />
            )}
            {likes} Likes
          </div>
          <div className="item" onClick={() => setCommentOpen(!commentOpen)}>
            <TextsmsOutlinedIcon />
            {post.commentsIndex} Comments
          </div>
        </div>

        {commentOpen && <Comments postId={post.id} />}
      </div>
    </div>
  );
};

export default Post;