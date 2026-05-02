import "./leftBar.scss";
import { Link } from "react-router-dom";
import Friends from "../../assets/friend.png";
import ProfilePic from "../../assets/default-avatar.png";

import { AuthContext } from "../../context/authContext";
import { useContext } from "react";

const LeftBar = () => {

  const { currentUser } = useContext(AuthContext);

  return (
    <div className="leftBar">
      <div className="container">
        <div className="menu">
          <Link
            to={`/profile/${currentUser.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div className="user">
              <img
                src={currentUser.profilePic || ProfilePic}
                alt=""
              />
              <span>{currentUser.name}</span>
            </div>
          </Link>
          <Link
            to={`/profile/${currentUser.id}/friends`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div className="item">
              <img src={Friends} alt="" />
              <span>Prieteni</span>
            </div>
          </Link>

        </div>
        <hr />
        <div className="activity">

        </div>
      </div>
    </div>
  );
};

export default LeftBar;