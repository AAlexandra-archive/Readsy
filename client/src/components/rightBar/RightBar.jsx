import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./rightBar.scss";
import BookCard from "./BookCard"; 

const BOOKS_PER_ROW = 3;

const GENRES = [
  "Arts & entertainment",
  "Biographies & memoirs",
  "Books in Spanish",
  "Business & investing",
  "Children's audiobooks",
  "Computers & technology",
  "Cooking, food & wine",
  "Education",
  "Engineering",
  "Fiction & literature",
  "Health, mind & body",
  "History",
  "Home & garden",
  "Language instruction",
  "Law",
  "Medicine",
  "Mystery & thrillers",
  "Parenting & families",
  "Politics & current events",
  "Religion & spirituality",
  "Romance",
  "Science & math",
  "Science & technology",
  "Science fiction & fantasy",
  "Self-help",
  "Sports",
  "Textbooks",
  "Travel",
  "Young adult"
];

const RightBar = () => {
  const [bookData, setBookData] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFallbackSearch, setIsFallbackSearch] = useState(false);

  const dropdownRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const lastSearchRef = useRef("");

  useEffect(() => {
    //fetchBooks("","fiction");
    setGenres(GENRES);
  }, []);

  // Debounce search input to prevent excessive API calls
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (search.trim() && search !== lastSearchRef.current) {
      debounceTimerRef.current = setTimeout(() => {
        fetchBooks(search, selectedGenre);
        lastSearchRef.current = search;
      }, 500); // Wait 500ms after user stops typing
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchBooks = (query = search, genre = selectedGenre, isRetry = false) => {
    if (!query.trim() && !genre) return;
    
    // Update last search reference to prevent duplicate calls
    lastSearchRef.current = query;
    
    setIsLoading(true);
    setCurrentIndex(0);

    let searchQuery = query.trim() ? `${query}` : "";
    if (genre) {
      searchQuery = searchQuery ? `${searchQuery}+subject:${genre}` : `subject:${genre}`;
    }

    axios
      .get(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchQuery)}&maxResults=20`)
      .then((res) => {
      const items = res.data.items || [];
      if (items.length === 0 && genre && !isRetry) {
        setSelectedGenre(""); 
        fetchBooks(query, "", true); // caută din nou fără gen (all genres)
      } else {
        setBookData(items);
      }
      })
      .catch((err) =>{
        console.error("Fetch books error:", err);
        setBookData([]);
      })
      .finally(() => setIsLoading(false));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      // Clear debounce timer and search immediately
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      fetchBooks();
    }
  };

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const selectGenre = (genre) => {
    setSelectedGenre(genre);
    setIsDropdownOpen(false);
    fetchBooks(search, genre);
  };

  return (
    <div className="rightBar">
      <div className="container">
        <div className="item book-section">
          <span>Cărți</span>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Caută cărți"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button onClick={() => fetchBooks()}>Caută</button><div></div>
            <button className="filter-button" title="Filter by genre" onClick={toggleDropdown}>
              Filtrează
            </button>
            {isDropdownOpen && (
              <div className="genre-dropdown" ref={dropdownRef}>
                <div className="genre-option" onClick={() => selectGenre("")}>
                  Toate genurile
                </div>
                {genres.map((genre) => (
                  <div
                    key={genre}
                    className="genre-option"
                    onClick={() => selectGenre(genre)}
                  >
                    {genre}
                  </div>
                ))}
              </div>
            )}
          </div>

          {isLoading && <p>Încarcare cărți...</p>}
          {!isLoading && bookData.length === 0 && <p>Începem o nouă aventură?</p>}

          {!isLoading && bookData.length > 0 && (
            <div className="book-results">
              {bookData.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RightBar;