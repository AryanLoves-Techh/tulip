import { Router } from "express";
import { createTask, getTasks, getTasksById, updateTask, deleteTask } from "../controllers/tasks.controllers.js";

const router = Router();

router.post("/", createTask);
router.get("/", getTasks);
router.get("/:id", getTasksById);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;
