import express from "express";
import {
  getUserById,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  isFollowing,
  searchUsers,
  updateUser,
} from "../controllers/userController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/search", searchUsers);
router.get("/:id", authMiddleware, getUserById);


router.post("/:id/follow", authMiddleware, followUser);
router.post("/:id/unfollow", authMiddleware, unfollowUser);

router.get("/:id/followers", authMiddleware, getFollowers);
router.get("/:id/following", authMiddleware, getFollowing);

router.get("/:id/is-following",authMiddleware, isFollowing);

router.put(
  "/profile",
  authMiddleware,
  (req, res, next) => {
    req.uploadFolder = "profilePics";
    next();
  },
  upload.single("image"),
  updateUser
);

export default router;
