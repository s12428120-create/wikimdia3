const overviewService = require('../services/overviewService');

async function getOverview(req, res, next) {
  try {
    const overview = await overviewService.getOverview();
    res.json(overview);
  } catch (error) {
    next(error);
  }
}

module.exports = { getOverview };