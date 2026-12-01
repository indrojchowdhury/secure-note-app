
import express from "express";
import {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    groupUsersByInterests
} from "../controllers/userController.js";

import {
    authenticateToken,
    requireAdmin
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticateToken, requireAdmin);

router.get("/", getAllUsers);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

router.get("/group-by-interests", groupUsersByInterests);

export default router;
