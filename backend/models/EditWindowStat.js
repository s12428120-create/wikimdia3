const mongoose = require('mongoose');

const editWindowStatSchema = new mongoose.Schema(
  {
    windowStart: { type: Date, required: true },
    windowEnd: { type: Date, required: true },
    wiki: { type: String, default: 'all' },
    humanEdits: { type: Number, default: 0 },
    botEdits: { type: Number, default: 0 },
    totalEdits: { type: Number, default: 0 },
    activeEditors: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    collection: 'edit_window_stats',
  }
);

editWindowStatSchema.index({ windowStart: -1 });
editWindowStatSchema.index({ wiki: 1, windowStart: -1 });

module.exports = mongoose.model('EditWindowStat', editWindowStatSchema);