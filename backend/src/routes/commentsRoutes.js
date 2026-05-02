import express from "express";
import { getCommentsByPost, createComment } from "../controllers/commentsController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/:postId", authMiddleware, getCommentsByPost);
router.post("/", authMiddleware, createComment);

export default router;
