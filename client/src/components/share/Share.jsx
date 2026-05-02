import "./share.scss";
import Image from "../../assets/img.png";
import ProfilePic from "../../assets/default-avatar.png";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { useQueryClient } from "@tanstack/react-query";

const Share = ({ onPostCreated, userId }) => {
  const { currentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);

  const [readList, setReadList] = useState([]);
  const [showBookSearch, setShowBookSearch] = useState(false);
  const [bookQuery, setBookQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);

  const fetchReadList = async () => {
    try {
      const res = await fetch(
        `http://localhost:5001/api/readList/${currentUser.id}`,
        { credentials: "include" }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch readlist");
      }

      const data = await res.json();

      if (Array.isArray(data)) {
        setReadList(data);
      } else if (Array.isArray(data.data)) {
        setReadList(data.data);
      } else if (Array.isArray(data.items)) {
        setReadList(data.items);
      } else {
        setReadList([]);
      }
    } catch (err) {
      console.error("Failed to fetch readlist", err);
      setReadList([]);
    }
  };


  const filteredBooks = Array.isArray(readList)
    ? readList.filter(
      item =>
        item.book &&
        item.book.title &&
        item.book.title.toLowerCase().includes(bookQuery.toLowerCase())
    )
    : [];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content && !file) return;

    try {
      const formData = new FormData();
      formData.append("content", content);
      if (file) {
        formData.append("image", file);
      }
      if (selectedBook?.id) {
        formData.append("bookId", selectedBook.id);
      }

      const res = await fetch("http://localhost:5001/api/posts", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const newPost = await res.json();

      setContent("");
      setFile(null);
      setSelectedBook(null);
      setBookQuery("");
      setShowBookSearch(false);

     
      queryClient.invalidateQueries({ queryKey: ["posts", "feed"] });
      
       if (userId) {
        queryClient.invalidateQueries({ queryKey: ["posts", userId] });
      }

      onPostCreated?.(newPost);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="share">
      <div className="container">
        <form onSubmit={handleSubmit}>
          <div className="top">
            <img src={currentUser.profilePic || ProfilePic} alt="" />
            <input
              type="text"
              placeholder={`What's on your mind ${currentUser.name}?`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          {selectedBook && (
            <div className="selected-book">
              <span>References:</span>
              <strong>{selectedBook.title}</strong>
              <button type="button" onClick={() => setSelectedBook(null)}>
                X
              </button>
            </div>
          )}

          {file && (
            <div className="selected-file">
              <span>{file.name}</span>
              <button type="button" onClick={() => setFile(null)}>
                X
              </button>
            </div>
          )}

          {showBookSearch && (
            <div className="book-search">
              <input
                type="text"
                placeholder="Search your readlist..."
                value={bookQuery}
                onChange={(e) => setBookQuery(e.target.value)}
              />

              <div className="book-results">
                {filteredBooks.map(item => (
                  <div
                    key={item.book.id}
                    className="book-result"
                    onClick={() => {
                      setSelectedBook(item.book);
                      setShowBookSearch(false);
                      setBookQuery("");
                    }}
                  >
                    <img
                      src={item.book.thumbnail || "/book-placeholder.png"}
                      alt=""
                    />
                    <span>{item.book.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <hr />

          <div className="bottom">
            <div className="left">
              <input
                type="file"
                id="file"
                style={{ display: "none" }}
                onChange={(e) => setFile(e.target.files[0])}
              />
              <label htmlFor="file">
                <div className="item">
                  <img src={Image} alt="" />
                  <span>Add Image</span>
                </div>
              </label>

              <div
                className="item"
                onClick={() => {
                  setShowBookSearch(!showBookSearch);
                  if (!showBookSearch) fetchReadList();
                }}
              >
                <span>📚 Reference book</span>
              </div>
            </div>

            <div className="right">
              <button type="submit">Share</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Share;
