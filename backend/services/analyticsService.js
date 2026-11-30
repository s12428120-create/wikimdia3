
const HllResult = require("../models/HllResult");

// Save a new experiment without deleting previous experiments
const saveExperiment = async (experimentData) => {
    return await HllResult.create(experimentData);
};

// Get all experiments
const getAllHllResults = async () => {
    return await HllResult.find({})
        .sort({ datasetSize: 1, measuredAt: 1 })
        .lean();
};

module.exports = {
    saveExperiment,
    getAllHllResults
};
