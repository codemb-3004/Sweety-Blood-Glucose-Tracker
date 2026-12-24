const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../db");

const router = express.Router();

router.post("/register", async (req, res) => {
    const { name, email, password } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            message: "Please enter your name."
        });
    }

    if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
            message: "Please enter your email."
        });
    }

    if (typeof password !== "string" || !password.trim()) {
        return res.status(400).json({
            message: "Please enter your password."
        });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length > 100) {
        return res.status(400).json({
            message: "Name cannot exceed 100 characters."
        });
    }

    if (normalizedEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
            message: "Please enter a valid email address."
        });
    }

    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
            message: "Password must contain at least 8 characters and at most 72 bytes."
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING
             RETURNING id, name, email`,
            [trimmedName, normalizedEmail, passwordHash]
        );

        if (result.rowCount === 0) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        res.status(201).json({
            message: "Registration successful.",
            user: result.rows[0]
        });
    } catch (error) {
        console.error("Registration failed:", error.code);
        res.status(500).json({
            message: "Could not register. Please try again."
        });
    }
});

module.exports = router;