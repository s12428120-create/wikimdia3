const Edit = require("../models/Edit");
const { wikiLabels } = require("../data/activityMockData");

const buildFilter = (query) => {
    const { wiki, isBot } = query;

    const filter = {};

    if (wiki && wiki !== "all") {
        filter.wiki = wiki;
    }

    if (isBot === "true") {
        filter.bot = true;
    } else if (isBot === "false") {
        filter.bot = false;
    }

    return filter;
};

const getActivity = async (req, res) => {
    try {
        const filter = buildFilter(req.query);

        const recentEdits = await Edit.find(filter)
            .sort({ eventTime: -1, offset: -1 })
            .limit(12)
            .lean();

        const stats = await Edit.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalEdits: { $sum: 1 },
                    humanEdits: {
                        $sum: {
                            $cond: [
                                { $eq: ["$bot", false] },
                                1,
                                0
                            ]
                        }
                    },
                    botEdits: {
                        $sum: {
                            $cond: [
                                { $eq: ["$bot", true] },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        const pages = await Edit.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        wiki: "$wiki",
                        title: "$title"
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
            recentEdits: recentEdits.map(edit => ({
                id: edit._id.toString(),
                wiki: edit.wiki,
                title: edit.title,
                pageTitle: edit.title,
                user: edit.user,
                editorName: edit.user,
                username: edit.user,
                bot: edit.bot,
                isBot: edit.bot,
                type: edit.type,
                editType: edit.type,
                timestamp: edit.eventTime,
                eventTime: edit.eventTime,
                editSize: null
            }))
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
        const filter = buildFilter(req.query);

        const pages = await Edit.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        pageTitle: "$title",
                        wiki: "$wiki"
                    },
                    totalEdits: { $sum: 1 },
                    humanEdits: {
                        $sum: {
                            $cond: [
                                { $eq: ["$bot", false] },
                                1,
                                0
                            ]
                        }
                    },
                    botEdits: {
                        $sum: {
                            $cond: [
                                { $eq: ["$bot", true] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            {
                $sort: {
                    totalEdits: -1,
                    "_id.wiki": 1,
                    "_id.pageTitle": 1
                }
            },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    id: {
                        $concat: [
                            "$_id.wiki",
                            ":",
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