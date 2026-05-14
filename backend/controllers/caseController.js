import crypto from "crypto";
import mongoose from "mongoose";
import path from "path";

import mime from "mime-types";
import sizeOf from "image-size";

import Case from "../models/Case.js";
import Evidence from "../models/Evidence.js";


// ========================================
// CREATE CASE
// ========================================
export const createCase = async (req, res) => {
  try {

    const { title, description } = req.body;

    // Validation
    if (!title || title.trim() === "") {
      return res.status(400).json({
        message: "Title is required"
      });
    }

    // Create case
    const newCase = new Case({
      title: title.trim(),
      description
    });

    // Save to database
    await newCase.save();

    // Response
    return res.status(201).json(newCase);

  } catch (error) {

    console.error("Create Case Error:", error);

    return res.status(500).json({
      error: error.message
    });
  }
};


// ========================================
// GET ALL CASES
// ========================================
export const getCases = async (req, res) => {
  try {

    // Fetch all cases
    const cases = await Case.find()
      .sort({ createdAt: -1 });

    // Response
    return res.status(200).json(cases);

  } catch (error) {

    console.error("Get Cases Error:", error);

    return res.status(500).json({
      error: error.message
    });
  }
};


// ========================================
// ADD EVIDENCE + METADATA EXTRACTION
// ========================================
export const addEvidence = async (req, res) => {
  try {

    const { caseId } = req.body;

    // Uploaded file
    const file = req.file;

    // Validation
    if (!caseId || !file) {
      return res.status(400).json({
        message: "caseId and file are required"
      });
    }

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(caseId)) {
      return res.status(400).json({
        message: "Invalid caseId"
      });
    }

    // Check case exists
    const existingCase = await Case.findById(caseId);

    if (!existingCase) {
      return res.status(404).json({
        message: "Case not found"
      });
    }

    // ========================================
    // HASH GENERATION
    // ========================================

    const hash = crypto
      .createHash("sha256")
      .update(file.buffer)
      .digest("hex");

    // ========================================
    // METADATA EXTRACTION
    // ========================================

    const mimeType =
      file.mimetype ||
      mime.lookup(file.originalname);

    const fileSize = file.size;

    const extension = path.extname(
      file.originalname
    );

    let resolution = null;

    // ========================================
    // IMAGE METADATA
    // ========================================

    if (mimeType.startsWith("image/")) {

      try {

        const dimensions = sizeOf(file.buffer);

        resolution = {
          width: dimensions.width,
          height: dimensions.height
        };

      } catch (err) {

        console.log("Image metadata extraction failed");
      }
    }

    // ========================================
    // CREATE EVIDENCE
    // ========================================

    const evidence = new Evidence({
      caseId,

      fileName: file.originalname,

      fileHash: hash,

      mimeType,

      fileSize,

      extension,

      resolution
    });

    // Save evidence
    await evidence.save();

    // ========================================
    // RESPONSE
    // ========================================

    return res.status(201).json({
      message: "Evidence uploaded successfully",

      evidenceId: evidence._id,

      hash,

      metadata: {
        mimeType,
        fileSize,
        extension,
        resolution
      },

      evidence
    });

  } catch (error) {

    console.error("Add Evidence Error:", error);

    return res.status(500).json({
      error: error.message
    });
  }
};


// ========================================
// VERIFY EVIDENCE INTEGRITY
// ========================================
export const verifyEvidence = async (req, res) => {
  try {

    const { evidenceId } = req.body;

    // Uploaded verification file
    const file = req.file;

    // Validation
    if (!evidenceId || !file) {
      return res.status(400).json({
        message: "evidenceId and file are required"
      });
    }

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(evidenceId)) {
      return res.status(400).json({
        message: "Invalid evidenceId"
      });
    }

    // Find evidence
    const evidence = await Evidence.findById(evidenceId);

    if (!evidence) {
      return res.status(404).json({
        message: "Evidence not found"
      });
    }

    // ========================================
    // HASH VERIFICATION
    // ========================================

    const newHash = crypto
      .createHash("sha256")
      .update(file.buffer)
      .digest("hex");

    // Compare hashes
    const isValid =
      newHash === evidence.fileHash;

    // ========================================
    // RESPONSE
    // ========================================

    return res.status(200).json({
      message: isValid
        ? "Evidence is valid"
        : "Evidence has been tampered",

      isValid,

      originalHash: evidence.fileHash,

      newHash
    });

  } catch (error) {

    console.error("Verify Evidence Error:", error);

    return res.status(500).json({
      error: error.message
    });
  }
};