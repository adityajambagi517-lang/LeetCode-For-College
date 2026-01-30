const jwt = require("jsonwebtoken");

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({ error: "No authentication token provided" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
        req.userId = decoded.userId;
        req.userType = decoded.userType;

        next();
    } catch (error) {
        res.status(401).json({ error: "Invalid or expired token" });
    }
};

const teacherAuth = async (req, res, next) => {
    if (req.userType !== "teacher" && req.userType !== "admin") {
        return res.status(403).json({ error: "Access denied. Teachers only." });
    }
    next();
};

const adminAuth = async (req, res, next) => {
    if (req.userType !== "admin") {
        return res.status(403).json({ error: "Access denied. Admins only." });
    }
    next();
};

module.exports = { authMiddleware, teacherAuth, adminAuth };
