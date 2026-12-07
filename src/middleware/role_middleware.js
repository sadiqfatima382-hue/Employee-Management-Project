const prisma = require("../config/prisma.js");

const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).send({
                status: "failed",
                message: "Unauthorized User"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).send({
                status: "failed",
                message: "Access Denied"
            });
        }

        next();
    };
};

module.exports = authorizeRoles;