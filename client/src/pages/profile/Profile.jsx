import "./profile.scss";
import React, { useEffect, useState, useContext, useRef } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { AuthContext } from "../../context/authContext";
import Posts from "../../components/posts/Posts";
import BookCarousel from "../../components/bookCarousel/BookCarousel";
import Share from "../../components/share/Share";
import ProfilePic from "../../assets/default-avatar.png";
import EditProfileModal from "./EditProfileModal";
import { useFollowers, useFollowing, useUser, useReadList, useIsFollowing } from "../../hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";

const FriendRow = ({ user }) => {
  const { currentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (user.id === currentUser.id) return;

    fetch(`/api/users/${user.id}/is-following`, {
      credentials: "include",
    })
      .then(res => res.json())
      .then(data => setIsFollowing(data.isFollowing))
      .catch(console.error);
  }, [user.id, currentUser.id]);

  const toggleFollow = async () => {
    await fetch(
      `/api/users/${user.id}/${isFollowing ? "unfollow" : "follow"}`,
      {
        method: "POST",
        credentials: "include",
      }
    );
    setIsFollowing(prev => !prev);
    
    // Invalidate followers and following lists
    queryClient.invalidateQueries({ queryKey: ["followers"] });
    queryClient.invalidateQueries({ queryKey: ["following"] });
  };

  return (
    <div className="friend-row">
      <img
        src={user.profilePic || ProfilePic}
        alt=""
      />
      <div className="info">
        <Link to={`/profile/${user.id}`}>
          <strong>{user.name}</strong>
        </Link>
        <span>@{user.username}</span>
      </div>

      {user.id !== currentUser.id && (
        <button onClick={toggleFollow}>
          {isFollowing ? "Unfollow" : "Follow"}
        </button>
      )}
    </div>
  );
};


const Profile = () => {
  const { currentUser, setCurrentUser } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const { id } = useParams();
  const location = useLocation();
  const isFriendsPage = location.pathname.endsWith("/friends");

  const [user, setUser] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loadingFollow, setLoadingFollow] = useState(false);

  const [books, setBooks] = useState([]);
  const [bookFilter, setBookFilter] = useState("ALL");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const filterDropdownRef = useRef(null);

  const [posts, setPosts] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isOwnProfile = user && currentUser && user.id === currentUser.id;

  const { data: fetchedUser, isLoading: userLoading } = useUser(id);
  const { data: followersData, isLoading: followersLoading } = useFollowers(isFriendsPage && id ? id : null);
  const { data: followingData, isLoading: followingLoading } = useFollowing(isFriendsPage && id ? id : null);
  const { data: booksData, isLoading: booksLoading } = useReadList(user?.id, bookFilter);
  const { data: isFollowingData, isLoading: followStatusLoading } = useIsFollowing(id && !isOwnProfile ? id : null);


  useEffect(() => {
    if (fetchedUser && id === currentUser.id) {
      setUser(currentUser);
    } else if (fetchedUser) {
      setUser(fetchedUser);
      if (isFollowingData) {
        setIsFollowing(isFollowingData.isFollowing);
      }
    }
  }, [fetchedUser, isFollowingData, id, currentUser]);

 
  const handleFollowToggle = async () => {
    if (loadingFollow) return;
    setLoadingFollow(true);

    try {
      await fetch(
        `/api/users/${id}/${isFollowing ? "unfollow" : "follow"}`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      setIsFollowing(prev => !prev);
      
      // Invalidate followers and following lists
      queryClient.invalidateQueries({ queryKey: ["followers"] });
      queryClient.invalidateQueries({ queryKey: ["following"] });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingFollow(false);
    }
  };

 
  useEffect(() => {
    if (booksData) {
      setBooks(booksData);
    }
  }, [booksData]);

  useEffect(() => {
    if (followersData && followingData) {
      setFollowers(followersData);
      setFollowing(followingData);
    }
  }, [followersData, followingData]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target)) {
        setIsFilterDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="profile-main">
      {!user ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="profile-page">
            <div className="profile-picture-section">
              <img
                src={user.profilePic || ProfilePic}
                alt="Profile"
                className="profile-picture"
              />
            </div>
            <div className="profile-info-section">
              <h1>{user.name}</h1>
              <p>@{user.username}</p>
              {isOwnProfile ? (
                <>
                  <button onClick={() => setIsEditModalOpen(true)}>Edit Profile</button>
                  <button
                    onClick={async () => {
                      await fetch("/api/auth/logout", {
                        method: "POST",
                        credentials: "include",
                      });
                      window.location.href = "/login";
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={handleFollowToggle}
                  disabled={loadingFollow}
                >
                  {isFollowing ? "Unfollow" : "Follow"}
                </button>
              )}
            </div>
          </div>

          {isFriendsPage ? (
            <div className="friends-shadow-box">
              {followersLoading || followingLoading ? (
                <p>Loading friends...</p>
              ) : (
                <div className="friends-lists">
                  <div className="followers-list">
                    <h2>Followers</h2>
                    <div className="scroll-list">
                      {followers.length === 0 ? (
                        <p>No followers yet.</p>
                      ) : (
                        followers.map(u => (
                          <FriendRow key={u.id} user={u} />
                        ))
                      )}
                    </div>
                  </div>
                  <div className="following-list">
                    <h2>Following</h2>
                    <div className="scroll-list">
                      {following.length === 0 ? (
                        <p>Not following anyone yet.</p>
                      ) : (
                        following.map(u => (
                          <FriendRow key={u.id} user={u} />
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="profile-books">
                <h2>Books</h2>

                <div className="book-filters" ref={filterDropdownRef}>
                  <span className="filter-label">Filtrează după status: </span>
                  <button
                    className="filter-button"
                    onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                  >
                    {bookFilter === "ALL" ? "All Books" : bookFilter.replace("_", " ")}
                  </button>
                  {isFilterDropdownOpen && (
                    <div className="filter-dropdown">
                      {["ALL", "CURRENTLY_READING", "TBR", "READ", "DNF"].map((status) => (
                        <div
                          key={status}
                          className="filter-option"
                          onClick={() => {
                            setBookFilter(status);
                            setIsFilterDropdownOpen(false);
                          }}
                        >
                          {status === "ALL" ? "All Books" : status.replace("_", " ")}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {booksLoading ? (
                  <p>Loading books...</p>
                ) : books.length === 0 ? (
                  <p>No books yet.</p>
                ) : (
                  <BookCarousel books={books} />
                )}
              </div>

              <div className="posts">
                {isOwnProfile && (
                  <Share
                    userId={user.id}
                  />
                )}
                <Posts userId={user.id} />
              </div>
            </>
          )}
        </>
      )}
      {isEditModalOpen && (
        <EditProfileModal
          user={user}
          onClose={() => setIsEditModalOpen(false)}
          onSave={(updatedUser) => {
            setUser(updatedUser);
            if (isOwnProfile) {
              setCurrentUser(updatedUser);
            }
            setIsEditModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default Profile;
