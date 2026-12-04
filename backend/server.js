require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const activityRoutes = require('./routes/activityRoutes');
const alertsRoutes = require('./routes/alertsRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const overviewRoutes = require('./routes/overviewRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Wikipedia Monitor API is running',
  });
});

app.use('/api', activityRoutes);
app.use('/api', alertsRoutes);
app.use('/api', analyticsRoutes);
app.use('/api/overview', overviewRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(`${req.method} ${req.originalUrl}:`, error.message);

  const status = error.status || 500;
  res.status(status).json({
    error: {
      status,
      message: status === 500 ? 'Internal server error' : error.message,
    },
  });
});

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
}

startServer();