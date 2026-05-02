import { useContext, useRef, useState } from "react";
import "./stories.scss";
import { AuthContext } from "../../context/authContext";
import StoryCover from "../../assets/storyCover.png";
import { useStories } from "../../hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const Stories = () => {
  const { currentUser } = useContext(AuthContext);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();
  const { data: stories = [], isLoading } = useStories();
  const [currentIndex, setCurrentIndex] = useState(0);

  const storiesPerPage = 4;
  const displayedStories = stories.slice(currentIndex, currentIndex + storiesPerPage);
  const hasNext = currentIndex + storiesPerPage < stories.length;
  const hasPrev = currentIndex > 0;

  const handleNext = () => {
    if (hasNext) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (hasPrev) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleAddStoryClick = () => {
    fileInputRef.current.click();
  };


  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/stories", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to upload story");
      }

      queryClient.invalidateQueries({ queryKey: ["stories", "feed"] });
    } catch (err) {
      console.error("Story upload error:", err);
    } finally {
      e.target.value = null;
    }
  };

  return (
    <div className="storiesContainer">
      {hasPrev && (
        <button className="navArrow prevArrow" onClick={handlePrev}>
          <ChevronLeftIcon />
        </button>
      )}
      
      <div className="stories">
        <div className="story">
          <img src={StoryCover} alt="" />
          <span>{currentUser.name}</span>
          <button onClick={handleAddStoryClick}>+</button>

          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
        </div>

        {displayedStories.map((story) => (
          <div className="story" key={story.id}>
            <img
              src={`http://localhost:5001${story.imgUrl}`}
              alt=""
            />
            <span>{story.user.name}</span>
          </div>
        ))}
      </div>

      {hasNext && (
        <button className="navArrow nextArrow" onClick={handleNext}>
          <ChevronRightIcon />
        </button>
      )}
    </div>
  );
};

export default Stories;
