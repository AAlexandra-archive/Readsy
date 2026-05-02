import express from "express";
import { addToReadList, getUserReadList, removeFromReadList, updateReadList } from "../controllers/readListController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { addToReadListSchema } from "../validators/readListValidators.js";


const router = express.Router();

router.use(authMiddleware);

router.get("/:id", getUserReadList);


router.post("/", validateRequest(addToReadListSchema), addToReadList);


router.put("/:id", updateReadList);

router.delete("/:id", removeFromReadList);


export default router;