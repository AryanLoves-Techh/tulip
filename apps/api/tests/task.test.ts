
import {
  describe,
  it,
  expect,
  afterEach,
  afterAll,
} from "vitest";

import request from "supertest";
import app from "../src/app.js";
import { prisma } from "@tulip/database";

describe("POST /tasks", () => {
  it("should create a new task", async () => {
    const response = await request(app)
      .post("/tasks")
      .send({
        title: "Test task",
        description: "Created through automated testing",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);

    expect(response.body.data).toMatchObject({
      title: "Test task",
      description: "Created through automated testing",
      completed: false,
    });

    const savedTask = await prisma.task.findUnique({
      where: {
        id: response.body.data.id,
      },
    });

    expect(savedTask).not.toBeNull();
  });

  it("should trim whitespace from the title", async () => {
    const response = await request(app)
      .post("/tasks")
      .send({
        title: "  Learn TypeScript  ",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe("Learn TypeScript");
  });

  it("should reject an empty title", async () => {
    const response = await request(app)
      .post("/tasks")
      .send({
        title: "   ",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should reject a missing title", async () => {
    const response = await request(app)
      .post("/tasks")
      .send({
        description: "A task without a title",
      });

    expect(response.status).toBe(400);
  });

  it("should reject a non-string description", async () => {
    const response = await request(app)
      .post("/tasks")
      .send({
        title: "Test task",
        description: 123,
      });

    expect(response.status).toBe(400);
  });
});

afterEach(async () => {
  await prisma.task.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});


describe("GET /tasks", () => {
  it("should return all tasks", async () => {
    await prisma.task.createMany({
      data: [
        { title: "Task one" },
        { title: "Task two" },
      ],
    });

    const response = await request(app).get("/tasks");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(2);
  });

  it("should return an empty array when no tasks exist", async () => {
    const response = await request(app).get("/tasks");

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});

describe("GET /tasks/:id", () => {
  it("should return a task by ID", async () => {
    const task = await prisma.task.create({
      data: {
        title: "Find this task",
        description: "Testing task retrieval",
      },
    });

    const response = await request(app).get(`/tasks/${task.id}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data).toMatchObject({
      id: task.id,
      title: "Find this task",
    });
  });

  it("should return 404 for a nonexistent task", async () => {
    const response = await request(app).get(
      "/tasks/00000000-0000-4000-8000-000000000000"
    );

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});


describe("PATCH /tasks/:id", () => {
  it("should update the task title", async () => {
    const task = await prisma.task.create({
      data: {
        title: "Old title",
        description: "Original description",
      },
    });

    const response = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({
        title: "Updated title",
      });

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe("Updated title");
    expect(response.body.data.description).toBe(
      "Original description"
    );
  });

  it("should update only the completion status", async () => {
    const task = await prisma.task.create({
      data: {
        title: "Complete me",
        completed: false,
      },
    });

    const response = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({
        completed: true,
      });

    expect(response.status).toBe(200);
    expect(response.body.data.completed).toBe(true);
    expect(response.body.data.title).toBe("Complete me");
  });

  it("should allow setting description to null", async () => {
    const task = await prisma.task.create({
      data: {
        title: "Remove description",
        description: "Some description",
      },
    });

    const response = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({
        description: null,
      });

    expect(response.status).toBe(200);
    expect(response.body.data.description).toBeNull();
  });

  it("should reject an invalid completed value", async () => {
    const task = await prisma.task.create({
      data: {
        title: "Invalid update",
      },
    });

    const response = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({
        completed: "yes",
      });

    expect(response.status).toBe(400);
  });

  it("should reject an empty update", async () => {
    const task = await prisma.task.create({
      data: {
        title: "Empty update",
      },
    });

    const response = await request(app)
      .patch(`/tasks/${task.id}`)
      .send({});

    expect(response.status).toBe(400);
  });
  it("should return 404 when updating a nonexistent task", async () => {
    const response = await request(app)
        .patch("/tasks/00000000-0000-4000-8000-000000000000")
        .send({
        title: "Updated title",
        });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});


describe("DELETE /tasks/:id", () => {
  it("should delete an existing task", async () => {
    const task = await prisma.task.create({
      data: {
        title: "Task to delete",
      },
    });

    const response = await request(app)
      .delete(`/tasks/${task.id}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedTask = await prisma.task.findUnique({
      where: {
        id: task.id,
      },
    });

    expect(deletedTask).toBeNull();
  });

  it("should return 404 when deleting a nonexistent task", async () => {
    const response = await request(app).delete(
      "/tasks/00000000-0000-4000-8000-000000000000"
    );

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});

