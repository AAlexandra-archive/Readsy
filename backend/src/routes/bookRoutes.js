import express from "express";
import { upsertBook, getBookByGoogleId } from "../controllers/bookController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, upsertBook);
router.get("/:googleBookId", authMiddleware, getBookByGoogleId);


export default router;