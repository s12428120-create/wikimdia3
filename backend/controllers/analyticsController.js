
const HllResult = require("../models/HllResult");

// POST: Save a new HLL experiment
const createHllExperiment = async (req, res) => {
    try {
        const {
            datasetSize,
            exactUniqueEditors,
            approximateUniqueEditors,
            exactExecutionTimeMs,
            approximateExecutionTimeMs,
            exactMemoryBytes,
            approximateMemoryBytes
        } = req.body;

        const data = {
            datasetSize,
            exactUniqueEditors,
            approximateUniqueEditors,
            exactExecutionTimeMs,
            approximateExecutionTimeMs,
            exactMemoryBytes,
            approximateMemoryBytes
        };

        for (const [key, value] of Object.entries(data)) {
            if (
                value === undefined ||
                value === null ||
                typeof value !== "number" ||
                !Number.isFinite(value) ||
                value < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid or missing field: ${key}`
                });
            }
        }

        if (datasetSize === 0) {
            return res.status(400).json({
                success: false,
                message: "Dataset size must be greater than zero"
            });
        }

        const experiment = await HllResult.create(data);

        return res.status(201).json({
            success: true,
            message: "Experiment saved successfully",
            experiment
        });

    } catch (error) {
        console.error("Create Experiment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to save experiment"
        });
    }
};


// GET: Get all HLL experiments
const getHllAnalytics = async (req, res) => {
    try {
        const results = await HllResult.find({})
            .sort({ datasetSize: 1, measuredAt: 1 })
            .lean();

        const experiments = results.map(item => {
            const estimationError = Math.abs(
                item.exactUniqueEditors -
                item.approximateUniqueEditors
            );

            const estimationErrorPercentage =
                item.exactUniqueEditors === 0
                    ? 0
                    : (estimationError / item.exactUniqueEditors) * 100;

            return {
                ...item,
                estimationError,
                estimationErrorPercentage:
                    Number(estimationErrorPercentage.toFixed(4))
            };
        });

        const summary = experiments.length
            ? experiments.reduce((latest, current) =>
                new Date(current.measuredAt) >
                new Date(latest.measuredAt)
                    ? current
                    : latest
            )
            : null;

        return res.status(200).json({
            success: true,
            totalExperiments: experiments.length,
            summary,
            experiments
        });

    } catch (error) {
        console.error("Get Analytics Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve analytics"
        });
    }
};


module.exports = {
    createHllExperiment,
    getHllAnalytics
};
