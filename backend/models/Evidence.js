import mongoose from "mongoose";

const evidenceSchema = new mongoose.Schema(
  {
    // ================= CASE =================

    caseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Case",
      required: true
    },

    // ================= FILE INFO =================

    fileName: {
      type: String,
      required: true
    },

    fileHash: {
      type: String,
      required: true
    },

    // ================= METADATA =================

    mimeType: {
      type: String
    },

    fileSize: {
      type: Number
    },

    extension: {
      type: String
    },

    // Image metadata
    resolution: {
      width: Number,
      height: Number
    },

    // PDF metadata
    pdfPages: {
      type: Number
    },

    // Optional future auth support
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model(
  "Evidence",
  evidenceSchema
);