
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const hllResultSchema = new mongoose.Schema(
    {
        experimentId: {
            type: String,
            default: () => randomUUID(),
            unique: true
        },

        datasetSize: {
            type: Number,
            required: true,
            min: 1
        },

        exactUniqueEditors: {
            type: Number,
            required: true,
            min: 0
        },

        approximateUniqueEditors: {
            type: Number,
            required: true,
            min: 0
        },

        exactExecutionTimeMs: {
            type: Number,
            required: true,
            min: 0
        },

        approximateExecutionTimeMs: {
            type: Number,
            required: true,
            min: 0
        },

        exactMemoryBytes: {
            type: Number,
            required: true,
            min: 0
        },

        approximateMemoryBytes: {
            type: Number,
            required: true,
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

hllResultSchema.index({ datasetSize: 1 });
hllResultSchema.index({ measuredAt: -1 });

module.exports = mongoose.model("HllResult", hllResultSchema);
