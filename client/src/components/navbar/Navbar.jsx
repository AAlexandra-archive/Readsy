import "./navbar.scss";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import WbSunnyOutlinedIcon from "@mui/icons-material/WbSunnyOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { Link, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect, useRef } from "react";
import { DarkModeContext } from "../../context/darkModeContext";
import { AuthContext } from "../../context/authContext";
import ProfilePic from "../../assets/default-avatar.png";

const Navbar = () => {
  const { toggle, darkMode } = useContext(DarkModeContext);
  const { currentUser } = useContext(AuthContext);

  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);


  useEffect(() => {
  if (!search.trim()) {
    setResults([]);
    return;
  }

  const delayDebounce = setTimeout(async () => {
    try {
      const res = await fetch(`http://localhost:5001/api/users/search?q=${encodeURIComponent(search)}`);
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      setResults(data);
      setDropdownOpen(true);
    } catch (err) {
      console.error("Search error:", err);
    }
  }, 300);

  return () => clearTimeout(delayDebounce);
}, [search]);


  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectUser = (id) => {
    navigate(`/profile/${id}`);
    setSearch("");
    setDropdownOpen(false);
  };

  return (
    <div className="navbar">
      <div className="left">
        <Link to="/" style={{ textDecoration: "none", fontFamily: 'Irish Grover' }}>
          <span>readsy</span>
        </Link>
        <Link to="/" style={{ color: "inherit", display: "flex", alignItems: "center" }}>
          <HomeOutlinedIcon />
        </Link>
        {darkMode ? (
          <WbSunnyOutlinedIcon onClick={toggle} />
        ) : (
          <DarkModeOutlinedIcon onClick={toggle} />
        )}
        <div className="search" ref={dropdownRef}>
          <SearchOutlinedIcon />
          <input 
            type="text" 
            placeholder="Caută prieteni..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setDropdownOpen(true)}
          />
          {dropdownOpen && results.length > 0 && (
            <div className="search-dropdown">
              {results.map((user) => (
                <div
                  key={user.id}
                  className="search-item"
                  onClick={() => handleSelectUser(user.id)}
                >
                  <img
                    src={user.profilePic || ProfilePic}
                    alt={user.name}
                  />
                  <div>
                    <span>{user.name}</span>
                    <small>@{user.username}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="right">
          <Link 
            to={`/profile/${currentUser.id}`}
            style={{textDecoration: "none", color:"inherit"}}
          >
            <div className="user">
          <img
            src={currentUser.profilePic || ProfilePic}
            alt=""
          />
          <span>{currentUser.name}</span>
        </div>
        </Link>
      </div>
    </div>
  );
};

export default Navbar;