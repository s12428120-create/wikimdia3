const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const alertSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            default: () => randomUUID(),
            unique: true
        },

        pageTitle: {
            type: String,
            required: true
        },

        wiki: {
            type: String,
            required: true
        },

        editCount: {
            type: Number,
            required: true,
            min: 0
        },

        timeWindow: {
            type: String,
            default: "5 minutes"
        },

        severity: {
            type: String,
            enum: ["Low", "Medium", "High"],
            required: true
        },

        timestamp: {
            type: Date,
            required: true
        },

        description: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true,
        collection: "alerts"
    }
);

alertSchema.index({ timestamp: -1 });
alertSchema.index({ wiki: 1, severity: 1 });

module.exports = mongoose.model("Alert", alertSchema);