const express = require("express");
const cors = require("cors");
require("dotenv").config();

const activityRoutes = require("./routes/activityRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Wikipedia Monitor API is running"
    });
});

app.use("/api", activityRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});