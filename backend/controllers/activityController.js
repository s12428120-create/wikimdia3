const {
    activityStats,
    wikiLabels,
    topEditedPages,
    recentEdits
} = require("../data/activityMockData");


const getActivity = (req, res) => {
    res.status(200).json({
        activityStats,
        wikiLabels,
        recentEdits
    });
};


const getTopPages = (req, res) => {
    const pages = [...topEditedPages]
        .sort((a, b) => b.totalEdits - a.totalEdits)
        .slice(0, 10);

    res.status(200).json(pages);
};


module.exports = {
    getActivity,
    getTopPages
};