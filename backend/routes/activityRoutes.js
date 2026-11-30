const express = require("express");

const {
    getActivity,
    getTopPages
} = require("../controllers/activityController");

const router = express.Router();

router.get("/activity", getActivity);
router.get("/pages/top", getTopPages);

module.exports = router;