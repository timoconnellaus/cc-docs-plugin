import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { createTask, type Task } from "../src/models/task.js";

describe("Task Model", () => {
  test("createTask generates valid task", () => {
    const task = createTask("Test task");

    expect(task.title).toBe("Test task");
    expect(task.status).toBe("pending");
    expect(task.id).toBeDefined();
    expect(task.createdAt).toBeDefined();
    expect(task.completedAt).toBeUndefined();
  });

  test("createTask generates unique IDs", () => {
    const task1 = createTask("Task 1");
    const task2 = createTask("Task 2");

    expect(task1.id).not.toBe(task2.id);
  });
});

describe("Date Utils", () => {
  test("formatDate returns readable date", async () => {
    const { formatDate } = await import("../src/utils/date.js");
    const date = "2024-01-15T10:30:00.000Z";
    const formatted = formatDate(date);

    expect(formatted).toContain("2024");
    expect(formatted).toContain("Jan");
  });

  test("getRelativeTime returns 'just now' for recent dates", async () => {
    const { getRelativeTime } = await import("../src/utils/date.js");
    const now = new Date().toISOString();
    const relative = getRelativeTime(now);

    expect(relative).toBe("just now");
  });
});
