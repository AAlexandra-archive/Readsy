import React, { useState } from "react";
import "./addToReadListModal.scss";

const AddToReadListModal = ({ show, book, onClose }) => {
    const [rating, setRating] = useState("");
    const [review, setReview] = useState("");
    const [status, setStatus] = useState("TBR");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!show || !book) return null;

    const volumeInfo = book.volumeInfo || book;
    const {
      title = "Unknown Title",
      authors = [],
      imageLinks = {},
      publisher = "Unknown",
      publishedDate,
    } = volumeInfo || {};

    const thumbnail = imageLinks?.thumbnail || volumeInfo?.thumbnail || "";
    
    const authorsList = Array.isArray(authors) ? authors : (typeof authors === "string" ? [authors] : ["Unknown Author"]);
    
    const googleBookId = book.id;


    const handleSubmit = async () => {
        try {
            setLoading(true);
            setError("");

            const payload = {
                    book: {
                        googleId: googleBookId,
                        title: title || "Unknown",
                        authors: authorsList.length > 0 ? authorsList : ["Unknown Author"],
                        thumbnail: thumbnail || "",
                        publisher: publisher || "Unknown",
                        publishedYear: publishedDate ? parseInt(publishedDate.slice(0, 4)) : null,
                        description: volumeInfo?.description || "No description", 
                    },
                    status,
                    rating: rating ? Number(rating) : null,
                    review: review || "",
                };
            

             console.log("Sending payload:", payload);

             const res = await fetch("http://localhost:5001/api/readList", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
  if (data?.error === "Book already in the ReadList") {
    setError("Această carte se află deja în lista ta de lectură.");
    return;
  }
  throw new Error(data?.error || "Eroare la adăugarea cărții");
}


            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="overlay">
            <div className="overlay-inner small">
                <button className="close" onClick={onClose}>X</button>

                <div className="inner-box">
                    <img src={thumbnail} alt={title} />
                    <div>
                        <h2>{title}</h2>
                        <p>{authorsList?.join(", ")}</p>
                    </div>
                </div>

                <div className="form">
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="TBR">Want to Read</option>
                        <option value="CURRENTLY_READING">Currently Reading</option>
                        <option value="READ">Read</option>
                        <option value="DNF">Did Not Finish</option>
                    </select>

                    <input
                        type="number"
                        min="1"
                        max="5"
                        placeholder="Rating (1–5)"
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                    />

                    <textarea
                        placeholder="Write a review..."
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                    />

                    {error && <p className="error">{error}</p>}

                    <button disabled={loading} onClick={handleSubmit}>
                        {loading ? "Saving..." : "Save"}
                    </button>
                </div>
            </div>
        </div>
    )
}
export default AddToReadListModal; 
