import express from "express";
import {
  getMyProfile,
  getAllUsers,
  addInstructor,
  addStudent,
  updateUserStatus,
  updateMyProfile,
  bulkUploadInstructors,
  bulkUploadStudents,
} from "../controllers/user.controller.js";

import firebaseAuth from "../middlewares/firebaseAuth.js";
import attachUser from "../middlewares/attachUser.js";
import roleGuard from "../middlewares/roleGuard.js";
import upload from "../middlewares/uploadCsv.js";

const router = express.Router();


router.get(
  "/me",
  firebaseAuth,
  attachUser,
  getMyProfile
);

router.get(
  "/",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  getAllUsers
);

router.post(
  "/instructors",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  addInstructor
);

router.post(
  "/students",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  addStudent
);

router.post(
  "/instructors/bulk",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  upload.single("csv"),
  bulkUploadInstructors
);

router.post(
  "/students/bulk",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  upload.single("csv"),
  bulkUploadStudents
);

router.patch(
  "/:userId/status",
  firebaseAuth,
  attachUser,
  roleGuard("admin"),
  updateUserStatus
);

router.put(
  "/me",
  firebaseAuth,
  attachUser,
  updateMyProfile
);

export default router;
