
const HllResult = require("../models/HllResult");

const createHllExperiment = async (req, res) => {
  try {
    const {
      size,
      humanEdits = 0,
      botEdits = 0,
      exactCount,
      approximateCount,
      exactTime,
      approximateTime,
      exactMemoryDelta = null,
      approximateMemoryDelta = null,
      exactPeakMemory = null,
      approximatePeakMemory = null
    } = req.body;

    const requiredValues = {
      size,
      humanEdits,
      botEdits,
      exactCount,
      approximateCount,
      exactTime,
      approximateTime
    };

    for (const [key, value] of Object.entries(requiredValues)) {
      if (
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

    if (size === 0) {
      return res.status(400).json({
        success: false,
        message: "Dataset size must be greater than zero"
      });
    }

    const error = Math.abs(exactCount - approximateCount);

    const errorPercentage =
      exactCount === 0
        ? 0
        : (error / exactCount) * 100;

    const experiment = await HllResult.create({
      size,
      humanEdits,
      botEdits,
      exactCount,
      approximateCount,
      error,
      errorPercentage,
      exactTime,
      approximateTime,
      exactMemoryDelta,
      approximateMemoryDelta,
      exactPeakMemory,
      approximatePeakMemory
    });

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

const getHllAnalytics = async (req, res) => {
  try {
    const results = await HllResult.find({})
      .sort({ size: 1, measuredAt: 1 })
      .lean();

    const experiments = results.map(item => ({
      ...item,

      datasetSize: item.size,
      exactUniqueEditors: item.exactCount,
      approximateUniqueEditors: item.approximateCount,
      exactExecutionTimeMs: item.exactTime,
      approximateExecutionTimeMs: item.approximateTime,

      estimationError: item.error,
      estimationErrorPercentage: item.errorPercentage
    }));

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
