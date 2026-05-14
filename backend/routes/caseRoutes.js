import express from "express";
import multer from "multer";

import {
  createCase,
  getCases,
  addEvidence,
  verifyEvidence
} from "../controllers/caseController.js";

const router = express.Router();


// ========================================
// MULTER CONFIGURATION
// ========================================

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

const upload = multer({
  storage,

  // Optional file size limit (10MB)
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});


// ========================================
// CASE ROUTES
// ========================================

// Create investigation case
router.post("/", createCase);

// Get all investigation cases
router.get("/", getCases);


// ========================================
// EVIDENCE ROUTES
// ========================================

// Upload evidence file
router.post(
  "/evidence",
  upload.single("file"),
  addEvidence
);

// Verify evidence integrity
router.post(
  "/verify",
  upload.single("file"),
  verifyEvidence
);


export default router;