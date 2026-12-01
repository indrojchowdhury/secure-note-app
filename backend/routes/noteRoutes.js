
import express from "express";
import {
    createNote,
    getNotes,
    getNoteById,
    updateNote,
    deleteNote
} from "../controllers/noteController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticateToken);

router.route("/")
    .post(createNote)
    .get(getNotes);

router.route("/:id")
    .get(getNoteById)
    .put(updateNote)
    .delete(deleteNote);

export default router;
