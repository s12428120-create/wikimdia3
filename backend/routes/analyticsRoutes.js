
const express = require("express");

const {
    createHllExperiment,
    getHllAnalytics
} = require("../controllers/analyticsController");

const router = express.Router();

router.post("/analytics/hll", createHllExperiment);

router.get("/analytics/hll", getHllAnalytics);

module.exports = router;
