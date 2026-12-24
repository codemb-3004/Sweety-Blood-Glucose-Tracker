const express = require('express');
const helmet = require("helmet");
const pool = require("./db");
const authRoutes = require("./routes/auth");
const readingRoutes = require("./routes/readings");
const reportRoutes = require("./routes/reports");
const session = require("express-session");
const PgStore = require("connect-pg-simple")(session);

const app = express();
app.use(helmet({
    strictTransportSecurity: process.env.NODE_ENV === "production"
}));

app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
app.use(express.json({ limit: "10kb" }));
app.use(session({
    name: "sweety.sid",
    store: new PgStore({ pool }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 1000
    }
}));
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);
const PORT = Number(process.env.PORT) || 3000;

app.get("/", (req, res) => {
    res.send("Sweety API is running!");
});

app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "ok",
            message: "API and database are running"
        });
    }
    catch (error) {
        console.error("Database connection failed:", error.message);
        res.status(503).json({
            status: "error",
            message: "Database Unavailable"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});