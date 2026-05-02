import { useState } from "react";
import AddToReadListModal from "../books/AddToReadListModal.jsx";
import "./bookOverlay.scss";
import { useNavigate } from "react-router-dom";

const BookOverlay = ({ show, item, onClose }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();

  if (!show || !item || !item.volumeInfo) {
    return null;
  }

  const { volumeInfo } = item;
  return (
    <div className="overlay">
      <div className="overlay-inner">
        <button className="close" onClick={onClose}>
          Close
        </button>
        <div className="inner-box">
          <img
            src={volumeInfo.imageLinks?.smallThumbnail}
            alt={volumeInfo.title} />
          <div className="info">
            <h1>{volumeInfo.title}</h1>
            <h3>{volumeInfo.authors?.join(", ")}</h3>
            <h4>
              {volumeInfo.publisher} <span>{volumeInfo.publishedDate}</span>
            </h4>
            <button onClick={() => setShowAddModal(true)}>
              Add Book
            </button>
            <button
              onClick={() => {
                onClose();
                navigate(`/books/${item.id}`, { state: { book: item } });
              }}
            >
              Reviews
            </button>

            <button
              onClick={() => {
                onClose();
                navigate(`/books/${item.id}/posts`, { state: { book: item } });
              }}
            >
              Posts
            </button>
          </div>
        </div>
        <h4 className="description">{volumeInfo.description}</h4>
      </div>

      <AddToReadListModal
        show={showAddModal}
        book={item}
        onClose={() => setShowAddModal(false)}
      />
    </div>
  );
};

export default BookOverlay;