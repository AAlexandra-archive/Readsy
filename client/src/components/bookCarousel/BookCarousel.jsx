import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./BookCarousel.scss";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const BookCarousel = ({ books = [] }) => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const itemsPerView = 3;

  const maxIndex = Math.max(0, books.length - itemsPerView);

  useEffect(() => {
    setIndex((i) => Math.min(i, Math.max(0, books.length - itemsPerView)));
  }, [books.length]);

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(maxIndex, i + 1));

  return (
    <div className="book-carousel">
      <button className="nav prev" onClick={prev} disabled={index === 0} aria-label="Previous">
        <ChevronLeftIcon />
      </button>

      <div className="viewport">
        <div
          className="track"
          style={{ transform: `translateX(-${index * (100 / itemsPerView)}%)` }}
        >
          {books.map((item) => (
            <div 
              className="book-card" 
              key={item.id}
              onClick={() => navigate(`/books/${item.book?.googleId}`)}
              style={{ cursor: "pointer" }}
            >
              <img src={item.book?.thumbnail || "/default-book.png"} alt={item.book?.title || ""} />
              <h4>{item.book?.title}</h4>
              <p>{item.book?.authors?.join(", ")}</p>
            </div>
          ))}
        </div>
      </div>

      <button className="nav next" onClick={next} disabled={index >= maxIndex} aria-label="Next">
        <ChevronRightIcon />
      </button>
    </div>
  );
};

export default BookCarousel;
