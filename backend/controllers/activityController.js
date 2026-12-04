const Edit = require("../models/Edit");
const EditStats = require("../models/EditStats");

const { wikiLabels } = require("../data/activityMockData");

const getActivity = async (req, res) => {
    try {
        const { wiki, isBot } = req.query;

        const filter = {};
        const statsFilter = {};

        // Wiki Filter
        if (wiki && wiki !== "all") {
            filter.wiki = wiki;
            statsFilter.wiki = wiki;
        }

        // Human/Bot Filter
        if (isBot === "true") {
            filter.isBot = true;
        } else if (isBot === "false") {
            filter.isBot = false;
        }

        const recentEdits = await Edit.find(filter)
            .sort({ timestamp: -1 })
            .limit(12)
            .select("-_id -__v -createdAt -updatedAt");

        const stats = await EditStats.aggregate([
            { $match: statsFilter },
            {
                $group: {
                    _id: null,
                    totalEdits: { $sum: "$totalEdits" },
                    humanEdits: { $sum: "$humanEdits" },
                    botEdits: { $sum: "$botEdits" }
                }
            }
        ]);

        const pages = await EditStats.aggregate([
            { $match: statsFilter },
            {
                $group: {
                    _id: {
                        wiki: "$wiki",
                        pageTitle: "$pageTitle"
                    }
                }
            },
            { $count: "affectedPages" }
        ]);

        const activityStats = {
            totalEdits: stats[0]?.totalEdits || 0,
            humanEdits: stats[0]?.humanEdits || 0,
            botEdits: stats[0]?.botEdits || 0,
            affectedPages: pages[0]?.affectedPages || 0
        };

        res.status(200).json({
            activityStats,
            wikiLabels,
            recentEdits
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to fetch activity data"
        });
    }
};


const getTopPages = async (req, res) => {
    try {
        const { wiki } = req.query;

        const filter = {};

        if (wiki && wiki !== "all") {
            filter.wiki = wiki;
        }

        const pages = await EditStats.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        pageTitle: "$pageTitle",
                        wiki: "$wiki"
                    },
                    totalEdits: { $sum: "$totalEdits" },
                    humanEdits: { $sum: "$humanEdits" },
                    botEdits: { $sum: "$botEdits" }
                }
            },
            { $sort: { totalEdits: -1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    id: {
                        $concat: [
                            "$_id.wiki", ":",
                            "$_id.pageTitle"
                        ]
                    },
                    pageTitle: "$_id.pageTitle",
                    wiki: "$_id.wiki",
                    totalEdits: 1,
                    humanEdits: 1,
                    botEdits: 1
                }
            }
        ]);

        res.status(200).json(pages);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to fetch top pages"
        });
    }
};

module.exports = {
    getActivity,
    getTopPages
};