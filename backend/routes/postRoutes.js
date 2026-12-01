
import express from "express";
import {
    createPost,
    getAllPosts,
    getUserPosts
} from "../controllers/postController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getAllPosts);
router.get("/user/:userId", getUserPosts);
router.post("/", authenticateToken, createPost);

export default router;
