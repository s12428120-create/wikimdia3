const mongoose = require("mongoose");

const editStatsSchema = new mongoose.Schema(
    {
        pageTitle: {
            type: String,
            required: true
        },

        wiki: {
            type: String,
            required: true
        },

        totalEdits: {
            type: Number,
            required: true,
            min: 0
        },

        humanEdits: {
            type: Number,
            required: true,
            min: 0
        },

        botEdits: {
            type: Number,
            required: true,
            min: 0
        },

        windowStart: {
            type: Date,
            required: true
        },

        windowEnd: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true,
        collection: "edit_stats"
    }
);

editStatsSchema.index(
    {
        wiki: 1,
        pageTitle: 1,
        windowStart: 1,
        windowEnd: 1
    },
    { unique: true }
);

editStatsSchema.index({ windowStart: -1 });

module.exports = mongoose.model("EditStats", editStatsSchema);