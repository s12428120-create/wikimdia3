const mongoose = require("mongoose");

const editSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            unique: true
        },

        pageTitle: {
            type: String,
            required: true
        },

        editorName: {
            type: String,
            required: true
        },

        wiki: {
            type: String,
            required: true
        },

        isBot: {
            type: Boolean,
            required: true
        },

        editType: {
            type: String,
            required: true
        },

        timestamp: {
            type: Date,
            required: true
        },

        editSize: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true,
        collection: "edits"
    }
);

editSchema.index({ timestamp: -1 });
editSchema.index({ wiki: 1, isBot: 1 });

module.exports = mongoose.model("Edit", editSchema);