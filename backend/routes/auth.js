const express = require("express");
const bcrypt = require("bcrypt");
const { rateLimit } = require("express-rate-limit");
const pool = require("../db");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many login or sign-up attempts. Please try again later."
    }
});

router.post("/register", authLimiter, async (req, res) => {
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

router.post("/login", authLimiter, async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password) {
        return res.status(400).json({
            message: "Please enter your email and password."
        });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        return res.status(401).json({
            message: "Invalid email or password."
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
        const result = await pool.query(
            "SELECT id, name, email, password_hash FROM users WHERE email = $1",
            [normalizedEmail]
        );

        const user = result.rows[0];
        const passwordMatches = user && await bcrypt.compare(password, user.password_hash);

        if (!passwordMatches) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Could not start a session. Please try again."
                });
            }

            req.session.userId = user.id;

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        message: "Could not save the session. Please try again."
                    });
                }

                res.status(200).json({
                    message: "Login successful.",
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                });
            });
        });
    } catch (error) {
        console.error("Login failed:", error.code);
        res.status(500).json({
            message: "Could not log in. Please try again."
        });
    }
});

router.get("/me", requireAuth, async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, name, email FROM users WHERE id = $1",
            [req.session.userId]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Please log in again."
            });
        }

        res.json({ user: result.rows[0] });
    } catch (error) {
        console.error("Could not load user:", error.code);
        res.status(500).json({
            message: "Could not load your account."
        });
    }
});

router.post("/logout", requireAuth, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Could not log out. Please try again."
            });
        }

        res.clearCookie("sweety.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        res.json({ message: "Logged out successfully." });
    });
});

module.exports = router;
