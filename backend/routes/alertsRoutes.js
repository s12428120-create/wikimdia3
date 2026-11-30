const express = require("express");

const { getAlerts } = require("../controllers/alertsController");

const router = express.Router();

router.get("/alerts", getAlerts);

module.exports = router;