const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma.js");
const transpoter = require('../config/emailConfig.js')

class usercontroller {
    static userRegistration = async (req, res) => {
        console.log(req.body);

        const { name, email, password, password_confirmation, tc } = req.body;
        const normalizedEmail = String(email || "").trim().toLowerCase();

        if (!name || !normalizedEmail || !password || !password_confirmation || !tc) {
            return res.send({ status: "failed", message: "All fields are required" });
        }

        if (password !== password_confirmation) {
            return res.send({ status: "failed", message: "Password and confirm password doesn't match" });
        }

        try {
            const existingUser = await prisma.user.findUnique({
                where: { email: normalizedEmail }
            });

            if (existingUser) {
                return res.send({ status: "failed", message: "Email already exist" });
            }

            const existingAdmin = await prisma.user.findFirst({
                where: { role: "ADMIN" }
            });

            const salt = await bcrypt.genSalt(12);
            const hashPassword = await bcrypt.hash(password, salt);

            const newUser = await prisma.user.create({
                data: {
                    name: name.trim(),
                    email: normalizedEmail,
                    password: hashPassword,
                    role: existingAdmin ? "EMPLOYEE" : "ADMIN"
                }
            });

            const token = jwt.sign({ UserID: newUser.id }, process.env.JWT_SECRET_KEY, { expiresIn: '6d' });
            return res.send({ status: "success", message: "success", token });
        } catch (error) {
            console.log(error);
            return res.send({ status: "failed", message: "Registration failed" });
        }
    }

    static userLogin = async (req, res) => {
        console.log(req.body);
        try {
            const { email, password } = req.body || {};
            const normalizedEmail = String(email || "").trim().toLowerCase();

            if (!normalizedEmail || !password) {
                return res.send({ status: "failed", message: "All fields are required" });
            }

            const user = await prisma.user.findUnique({
                where: { email: normalizedEmail }
            });

            if (!user) {
                return res.send({ status: "failed", message: "Login failed" });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            const isLegacyPassword = user.password === password;

            if (isMatch || isLegacyPassword) {
                if (isLegacyPassword) {
                    const salt = await bcrypt.genSalt(12);
                    const hashPassword = await bcrypt.hash(password, salt);
                    await prisma.user.update({
                        where: { id: user.id },
                        data: { password: hashPassword }
                    });
                }

                const token = jwt.sign({ UserID: user.id }, process.env.JWT_SECRET_KEY, { expiresIn: '6d' });
                return res.send({ status: "success", message: "Login success", token });
            }

            return res.send({ status: "failed", message: "Email password is not valid" });
        } catch (error) {
            console.log(error);
            return res.send({ status: "failed", message: "unable to login" });
        }
    }
    static changeUserPassword = async (req, res) => {
        const { password, password_confirmation } = req.body
        if (password && password_confirmation) {
            if (password !== password_confirmation) {
                return res.send({ "status": "failed", "message": "New Password and confirm password doesn't match" })

            } else {
                const salt = await bcrypt.genSalt(12)
                const hashPassword = await bcrypt.hash(password, salt);
                await prisma.user.update({
                    where: {
                        id: req.user.id,
                    },
                    data: {
                        password: hashPassword,
                    },
                });
                return res.send({ "status": "success", "message": "password change" })

            }

        } else {
            return res.send({ "status": "failed", "message": "All fields are required" });

        }
    }
    static loggeduser = async (req, res) => {
        return res.send({ "user": req.user })
    }
    static sendUserPasswordResetEmail = async (req, res) => {
        const { email } = req.body;

        if (email) {

            const user = await prisma.user.findUnique({
                where: { email: email }
            });

            if (user) {

                const secret = user.id + process.env.JWT_SECRET_KEY;


                const token = jwt.sign({ userID: user.id }, secret, {
                    expiresIn: '15m'
                });


                const link = `http://127.0.0.1:3000/api/user/reset/${user.id}/${token}`;

                console.log(link);
                try {
                    await transpoter.sendMail({
                        from: process.env.EMAIL_FROM,
                        to: user.email,
                        subject: "Password reset link",
                        html: `<a href="${link}">Click here</a> to reset your password`
                    });

                    return res.send({
                        "status": "success", "message": "Password Reset Email Sent"
                    });

                } catch (error) {
                    console.log(error);

                    return res.send({
                        "status": "failed", "message": "Unable to send email"
                    });
                }



                res.send({
                    "status": "success", "message": "Password Reset Email Sent... Please Check Your Email"
                });
            } else {
                res.send({
                    "status": "failed", "message": "Email doesn't exist"
                });
            }
        } else {
            res.send({
                "status": "failed", "message": "Email field is required"
            });
        }
    }
    static userPasswordReset = async (req, res) => {
        const { password, password_confirmation } = req.body;
        const { id, token } = req.params;
        const user = await prisma.user.findUnique({ where: { id: Number(id) } });
        if (!user) {
            return res.send({ "status": "failed", "message": "User not found" });
        }
        const new_secret = user.id + process.env.JWT_SECRET_KEY;

        try {
            jwt.verify(token, new_secret)
            if (password && password_confirmation) {
                if (password !== password_confirmation) {
                    return res.send({ "status": "failed", "message": "New password and confirm password doesn't match" });
                }
                else {
                    const salt = await bcrypt.genSalt(12)
                    const hashPassword = await bcrypt.hash(password, salt);
                    await prisma.user.update({
                        where: {
                            id: Number(id),
                        },
                        data: {
                            password: hashPassword,
                        },
                    });
                    return res.send({ "status": "success", "message": "password reset successfully" });

                }
            } else {
                return res.send({ "status": "failed", "message": "all fields are required" })
            }
        }
        catch (error) {
            console.log(error);

            return res.send({ "status": "failed", "message": "invalid or expired token" });
        }

    }
}
module.exports = usercontroller;