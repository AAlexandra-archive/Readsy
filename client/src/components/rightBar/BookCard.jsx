import React, { useState } from "react";
import BookOverlay from "./BookOverlay";
import "./BookCard.scss";

const BookCard = ({ book }) => {
  const [show, setShow] = useState(false);
  const [bookItem, setItem] = useState();

  const { volumeInfo } = book;
  const thumbnail = volumeInfo.imageLinks?.smallThumbnail || "https://via.placeholder.com/128x192?text=No+Image";
  const title = volumeInfo.title || "Untitled";
  const authors = volumeInfo.authors?.join(", ") || "Unknown Author";

  return (
    <>
      <div
        className="bookCard"
        onClick={() => {
          setShow(true);
          setItem(book);
        }}
      >
        <img src={thumbnail} alt={title} />
        <div className="bookDescription">
          <h3 className="title">{title}</h3>
          <p>{authors}</p>
        </div>
      </div>
      <BookOverlay show={show} item={bookItem} onClose={() => setShow(false)} />
    </>
  );
};

export default BookCard;