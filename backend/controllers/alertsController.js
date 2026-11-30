const { editingAlerts } = require("../data/alertsMockData");

const getAlerts = (req, res) => {

    const alerts = [...editingAlerts].sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    res.status(200).json(alerts);
};

module.exports = { getAlerts };