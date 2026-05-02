import express from "express";
import { createStory, getFeedStories,} from "../controllers/storiesController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  (req, res, next) => {
    req.uploadFolder = "stories";
    next();
  },
  upload.single("image"),
  createStory
);

router.get("/feed", authMiddleware, getFeedStories);


export default router;
