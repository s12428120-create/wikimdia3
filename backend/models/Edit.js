const mongoose = require("mongoose");

const editSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            required: true
        },

        wiki: {
            type: String,
            required: true
        },

        title: {
            type: String,
            required: true
        },

        user: {
            type: String,
            required: true
        },

        bot: {
            type: Boolean,
            required: true
        },

        type: {
            type: String,
            required: true
        },

        timestamp: {
            type: Number,
            required: true
        },

        eventTime: {
            type: Date,
            required: true
        },

        topic: {
            type: String
        },

        partition: {
            type: Number
        },

        offset: {
            type: Number
        }
    },
    {
        collection: "edits",
        versionKey: false
    }
);

editSchema.index({ eventTime: -1 });

editSchema.index({ wiki: 1, bot: 1 });

module.exports = mongoose.model("Edit", editSchema);