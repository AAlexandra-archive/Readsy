import { useParams, useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import AddToReadListModal from "../../components/books/AddToReadListModal";
import "./book.scss";

const Book = () => {
  const { bookId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const googleBook = location.state?.book;

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [showAddToReadListModal, setShowAddToReadListModal] = useState(false);

  useEffect(() => {
    const syncAndFetchBook = async () => {
      try {
        if (googleBook) {
          await fetch("http://localhost:5001/api/books", {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              googleId: googleBook.id,
              title: googleBook.volumeInfo.title,
              authors: googleBook.volumeInfo.authors || [],
              thumbnail:
                googleBook.volumeInfo.imageLinks?.smallThumbnail || null,
              description: googleBook.volumeInfo.description || "",
            }),
          });
        }

      
        const res = await fetch(
          `http://localhost:5001/api/books/${bookId}`,
          { credentials: "include" }
        );

        const data = await res.json();
        setBook(data);
        setReviews(data.readListItems || []);
      } catch (err) {
        console.error("Failed to load book:", err);
      }
    };

    syncAndFetchBook();
  }, [bookId]);

  if (!book) return <div className="book">Loading book...</div>;

  return (
    <div className="book">
      <div className="content-wrapper">
        <div className="book-header">
          <img src={book.thumbnail} alt={book.title} />
          <div className="info">
            <h1>{book.title}</h1>
            <p>{book.authors}</p>
            <button onClick={() => setShowAddToReadListModal(true)}>
              Add to Read List
            </button>
            <button onClick={() => navigate(`/books/${bookId}/posts`, { state: { book: googleBook || book } })}>
              Posts
            </button>
          </div>
        </div>

        <p className="description">{book.description}</p>

        <div className="reviews">
          <h2>Reviews</h2>

          {reviews.length === 0 ? (
            <p>No reviews yet.</p>
          ) : (
            reviews.map((item) => (
              <div key={item.id} className="review">
                <strong>{item.user?.username}</strong>
                <p>Rating: {item.rating || "Not rated"} / 5</p>
                <p>{item.review || "No review text"}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <AddToReadListModal
        show={showAddToReadListModal}
        book={{ id: bookId, volumeInfo: book }}
        onClose={() => setShowAddToReadListModal(false)}
      />
    </div>
  );
};

export default Book;
