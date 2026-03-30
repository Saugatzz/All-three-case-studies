import express from "express";
import { body, param } from "express-validator";

import Project from "../models/Project.js";
import User from "../models/User.js";
import validate from "../middleware/validate.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.use(auth);

router.get("/", async (req, res, next) => {
  try {
    const projects = await Project.find({
      members: req.user._id,
    }).sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  [body("name").trim().notEmpty().withMessage("Project name is required")],
  validate,
  async (req, res, next) => {
    try {
      const { name, description = "", memberEmails = [] } = req.body;

      const users = await User.find({
        email: { $in: memberEmails },
      }).select("_id");

      const memberIds = [
        ...new Set([
          req.user._id.toString(),
          ...users.map((u) => u._id.toString()),
        ]),
      ];

      const project = await Project.create({
        name,
        description,
        owner: req.user._id,
        members: memberIds,
      });

      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:id/members",
  [param("id").isMongoId().withMessage("Invalid project id")],
  validate,
  async (req, res, next) => {
    try {
      const project = await Project.findById(req.params.id).populate(
        "members",
        "name email role"
      );

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const isMember = project.members.some(
        (m) => m._id.toString() === req.user._id.toString()
      );

      if (!isMember) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(project.members);
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  "/:id/members",
  [
    param("id").isMongoId().withMessage("Invalid project id"),
    body("email").isEmail().withMessage("Valid email is required"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      const isOwner =
        project.owner.toString() === req.user._id.toString();

      if (!isOwner && req.user.role !== "admin") {
        return res.status(403).json({
          message:
            "Only the project owner (or admin) can add members",
        });
      }

      const userToAdd = await User.findOne({
        email: req.body.email.toLowerCase().trim(),
      }).select("_id name email role");

      if (!userToAdd) {
        return res.status(404).json({
          message:
            "No user found with that email. Ask them to register first.",
        });
      }

      const alreadyMember = project.members.some(
        (id) => id.toString() === userToAdd._id.toString()
      );

      if (alreadyMember) {
        return res
          .status(409)
          .json({ message: "User is already a project member" });
      }

      project.members.push(userToAdd._id);
      await project.save();

      const populated = await Project.findById(project._id).populate(
        "members",
        "name email role"
      );

      res.json(populated.members);
    } catch (error) {
      next(error);
    }
  }
);

export default router;