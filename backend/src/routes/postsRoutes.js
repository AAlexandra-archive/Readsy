import express from "express";
import {
  createPost,
  getFeedPosts,
  getPostsByUser,
  getPostsByBookGoogleId,
  likePost,
  updatePost,
  deletePost,
} from "../controllers/postsController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  (req, res, next) => {
    req.uploadFolder = "posts";
    next();
  },
  upload.single("image"),
  createPost
);

router.get("/feed", authMiddleware, getFeedPosts);

router.get("/user/:id", authMiddleware, getPostsByUser);

router.get("/book/:googleBookId", authMiddleware, getPostsByBookGoogleId);

router.put("/:id/like", authMiddleware, likePost);
router.put("/:id", authMiddleware, updatePost);
router.delete("/:id", authMiddleware, deletePost);

export default router;
