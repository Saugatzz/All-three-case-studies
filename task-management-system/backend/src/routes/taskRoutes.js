import express from "express";
import { body, param, query } from "express-validator";

import Task from "../models/Task.js";
import Project from "../models/Project.js";
import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.use(auth);

const ensureProjectMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return { ok: false, code: 404, message: "Project not found" };
  const isMember = project.members.some((id) => id.toString() === userId.toString());
  if (!isMember) return { ok: false, code: 403, message: "Forbidden" };
  return { ok: true, project };
};

// GET all tasks
router.get(
  "/",
  [query("projectId").isMongoId().withMessage("projectId is required")],
  validate,
  async (req, res, next) => {
    try {
      const access = await ensureProjectMember(req.query.projectId, req.user._id);
      if (!access.ok) return res.status(access.code).json({ message: access.message });

      const filter = { projectId: req.query.projectId };
    if (req.query.status && req.query.status !== "all" && req.query.status !== "") {
  filter.status = req.query.status;
}
if (req.query.assignee && req.query.assignee !== "all" && req.query.assignee !== "") {
  filter.assignee = req.query.assignee;
}

      const tasks = await Task.find(filter)
        .populate("assignee", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });

      res.json(tasks);
    } catch (error) {
      next(error);
    }
  }
);

// POST create task
router.post(
  "/",
  [
    body("title").notEmpty().withMessage("Title is required"),
    body("projectId").isMongoId().withMessage("Valid projectId is required"),
    body("assignee").isMongoId().withMessage("Valid assignee is required"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const access = await ensureProjectMember(req.body.projectId, req.user._id);
      if (!access.ok) return res.status(access.code).json({ message: access.message });

      const task = await Task.create({ ...req.body, createdBy: req.user._id });
      const populated = await task.populate(["assignee", "createdBy"]);
      res.status(201).json(populated);
    } catch (error) {
      next(error);
    }
  }
);

// PUT update task
router.put(
  "/:id",
  [param("id").isMongoId()],
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ message: "Task not found" });

      const access = await ensureProjectMember(task.projectId, req.user._id);
      if (!access.ok) return res.status(access.code).json({ message: access.message });

      const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
        .populate("assignee", "name email")
        .populate("createdBy", "name email");

      res.json(updated);
    } catch (error) {
      next(error);
    }
  }
);

// PATCH update task status (for drag and drop)
router.patch(
  "/:id/status",
  [
    param("id").isMongoId(),
    body("status").isIn(["todo", "inprogress", "done"]).withMessage("Invalid status"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ message: "Task not found" });

      const access = await ensureProjectMember(task.projectId, req.user._id);
      if (!access.ok) return res.status(access.code).json({ message: access.message });

      task.status = req.body.status;
      await task.save();

      res.json(task);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE task
router.delete(
  "/:id",
  [param("id").isMongoId()],
  validate,
  async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ message: "Task not found" });

      const access = await ensureProjectMember(task.projectId, req.user._id);
      if (!access.ok) return res.status(access.code).json({ message: access.message });

      await task.deleteOne();
      res.json({ message: "Task deleted" });
    } catch (error) {
      next(error);
    }
  }
);

export default router;