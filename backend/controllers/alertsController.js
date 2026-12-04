const Alert = require("../models/Alert");

const getAlerts = async (req, res) => {
    try {
        const { wiki, severity } = req.query;

        const filter = {};

        if (wiki && wiki !== "all") {
            filter.wiki = wiki;
        }

        if (severity && severity !== "all") {
            filter.severity = severity;
        }

        const alerts = await Alert.find(filter)
            .sort({ timestamp: -1 })
            .select("-_id -__v -createdAt -updatedAt");

        res.status(200).json(alerts);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to fetch alerts"
        });
    }
};

module.exports = { getAlerts };