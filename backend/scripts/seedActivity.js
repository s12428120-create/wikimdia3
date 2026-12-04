require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");

const Edit = require("../models/Edit");
const EditStats = require("../models/EditStats");
const Alert = require("../models/Alert");

const {
    recentEdits,
    topEditedPages
} = require("../data/activityMockData");

const {
    editingAlerts
} = require("../data/alertsMockData");

const seedActivity = async () => {
    try {
        await connectDB();

        for (const edit of recentEdits) {
            await Edit.updateOne(
                { id: edit.id },
                { $set: edit },
                { upsert: true, runValidators: true }
            );
        }

        const stats = topEditedPages.map((page) => ({
            pageTitle: page.pageTitle,
            wiki: page.wiki,
            totalEdits: page.totalEdits,
            humanEdits: page.humanEdits,
            botEdits: page.botEdits,
            windowStart: new Date("2026-11-28T10:25:00Z"),
            windowEnd: new Date("2026-11-28T10:30:00Z")
        }));

        for (const stat of stats) {
            await EditStats.updateOne(
                {
                    pageTitle: stat.pageTitle,
                    wiki: stat.wiki,
                    windowStart: stat.windowStart,
                    windowEnd: stat.windowEnd
                },
                { $set: stat },
                { upsert: true, runValidators: true }
            );
        }

        for (const alert of editingAlerts) {
            await Alert.updateOne(
                { id: alert.id },
                { $set: alert },
                { upsert: true, runValidators: true }
            );
        }

        console.log("Activity data inserted successfully");

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedActivity();