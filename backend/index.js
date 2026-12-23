const express = require('express');

const app = express();
const PORT=3000;

app.get("/", (req, res) => {
    res.send("Sweety API is running!");
});

app.get("/api/health", (req, res)=> {
    res.status(200).json({
        status:"ok",
        message:"API is running"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});