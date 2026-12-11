
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const hllResultSchema = new mongoose.Schema(
  {
    experimentId: {
      type: String,
      default: () => randomUUID(),
      unique: true
    },
    size: {
      type: Number,
      required: true,
      min: 1
    },
    humanEdits: {
      type: Number,
      default: 0,
      min: 0
    },
    botEdits: {
      type: Number,
      default: 0,
      min: 0
    },
    exactCount: {
      type: Number,
      required: true,
      min: 0
    },
    approximateCount: {
      type: Number,
      required: true,
      min: 0
    },
    error: {
      type: Number,
      required: true,
      min: 0
    },
    errorPercentage: {
      type: Number,
      required: true,
      min: 0
    },
    exactTime: {
      type: Number,
      required: true,
      min: 0
    },
    approximateTime: {
      type: Number,
      required: true,
      min: 0
    },
    exactMemoryDelta: {
      type: Number,
      default: null
    },
    approximateMemoryDelta: {
      type: Number,
      default: null
    },
    exactPeakMemory: {
      type: Number,
      default: null,
      min: 0
    },
    approximatePeakMemory: {
      type: Number,
      default: null,
      min: 0
    },
    measuredAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

hllResultSchema.index({ size: 1 });
hllResultSchema.index({ measuredAt: -1 });

module.exports = mongoose.model(
  "HllResult",
  hllResultSchema,
  "hllresults"
);
