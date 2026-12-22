import type { Request, Response} from "express";
import { prisma } from "@tulip/database";


export const createTask = async (req: Request, res: Response) => {
  try {
    const { title, description } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid title is required",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
      },
    });

    return res.status(201).json({
      success: true,
      data: task,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Failed to create the task",
    });
  }
};


export const getTasks = async (req:Request, res:Response) => {
    try{
        const tasks = await prisma.task.findMany({
            orderBy: {
                createdAt: "desc"
            },
        });

        return res.status(200).json({
            success: true,
            data: tasks
        });
    } catch(err) {

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch tasks'
        });
    }
};

export const getTasksById = async (req:Request, res:Response) => {
    try{
        const { id } = req.params;

        if (typeof id !== "string") {
            return res.status(400).json({
                success: false,
                message: "A valid task ID is required"
            });
        }

        const task = await prisma.task.findUnique({
            where: { id }
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: task
        });
    } catch (err) {
        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch the task"
        });
    }
};


export const updateTask = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid task ID is required",
      });
    }

    const { title, description, completed } = req.body;

    const data: {
      title?: string;
      description?: string | null;
      completed?: boolean;
    } = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "A valid title is required",
        });
      }

      data.title = title.trim();
    }

    if (description !== undefined) {
      if (
        description !== null &&
        typeof description !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Description must be a string or null",
        });
      }

      data.description =
        typeof description === "string"
          ? description.trim() || null
          : null;
    }

    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Completed must be a boolean",
        });
      }

      data.completed = completed;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one valid field is required",
      });
    }

    const task = await prisma.task.update({
      where: { id },
      data,
    });

    return res.status(200).json({
      success: true,
      data: task,
    });
  }  catch (err) {
        console.error(err);

        if (
            typeof err === "object" &&
            err !== null &&
            "code" in err &&
            err.code === "P2025"
        ) {
            return res.status(404).json({
            success: false,
            message: "Task not found",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update task",
        });
    };
};


export const deleteTask = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid task ID is required",
      });
    }

    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await prisma.task.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Failed to delete task",
    });
  }
};