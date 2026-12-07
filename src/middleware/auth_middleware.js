const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma.js");

var checkUserAuth = async (req, res, next) => {
    let token
    const { authorization } = req.headers
    if (authorization && authorization.startsWith('Bearer')) {
        try {
            token = authorization.split(' ')[1]
            console.log("Token:", token);

            const { UserID } = jwt.verify(token, process.env.JWT_SECRET_KEY)
            console.log("UserID:", UserID);
            req.user = await prisma.user.findUnique({
                where: {
                    id: UserID,
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    department: true,
                    designation: true,
                    isActive: true,
                    profileImage: true,
                    createdAt: true,
                },
            });
            console.log("User:", req.user);
            console.log("Middleware Passed");
            next()
        } catch (error) {
            console.log(error);

            return res.status(401).send({
                "status": "failed", "message": "Unauthorized User"
            })
        }
    }
    if (!token) {
        return res.status(401).send({
            "status": "failed", "message": "Unauthorized User, No Token "
        })
    }
}
module.exports = checkUserAuth;

