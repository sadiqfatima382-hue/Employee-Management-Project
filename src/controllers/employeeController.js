const bcrypt = require("bcrypt");
const prisma = require("../config/prisma");
const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary")

class EmployeeController {

    static createEmployee = async (req, res) => {
        try {
            const { name, email, password, department, designation } = req.body;

            if (!name || !email || !password || !department || !designation) {
                return res.status(400).send({
                    status: "failed",
                    message: "All fields are required",
                });
            }

            const employee = await prisma.user.findUnique({
                where: { email },
            });

            if (employee) {
                return res.status(400).send({
                    status: "failed",
                    message: "Employee already exists",
                });
            }

            let profileImage = null;

            if (req.file) {
                const result = await new Promise((resolve, reject) => {
                    const stream = cloudinary.uploader.upload_stream(
                        { folder: "employees" },
                        (error, result) => {
                            if (error) reject(error);
                            else resolve(result);
                        }
                    );

                    streamifier.createReadStream(req.file.buffer).pipe(stream);
                });

                profileImage = result.secure_url;
            }

            const salt = await bcrypt.genSalt(12);
            const hashPassword = await bcrypt.hash(password, salt);

            const newEmployee = await prisma.user.create({
                data: {
                    name,
                    email,
                    password: hashPassword,
                    department,
                    designation,
                    role: "EMPLOYEE",
                    profileImage,
                },
            });

            return res.status(201).send({
                status: "success",
                message: "Employee created successfully",
                employee: newEmployee,
            });
        } catch (error) {
            console.error(error);

            return res.status(500).send({
                status: "failed",
                message: "Something went wrong",
                error: error.message,
            });
        }
    };

    static getAllEmployees = async (req, res) => {
        try {
            const page = Number(req.query.page) || 1;
            const limit = 10;
            const skip = (page - 1) * limit;
            const search = req.query.search || "";

            const where = {
                role: "EMPLOYEE",
                OR: [
                    {
                        name: { contains: search, mode: "insensitive" }
                    },
                    {
                        email: { contains: search, mode: "insensitive" }
                    }
                ]
            };

            const employees = await prisma.user.findMany({
                where,
                skip,
                take: limit,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    department: true,
                    designation: true,
                    isActive: true,
                    profileImage: true,
                    createdAt: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
            });

            const totalEmployees = await prisma.user.count({ where });

            return res.send({
                status: "success",
                currentPage: page,
                totalPages: Math.ceil(totalEmployees / limit),
                totalEmployees,
                employees,
            });
        } catch (error) {
            console.log(error);

            return res.send({
                status: "failed",
                message: "Unable to fetch employees",
            });
        }
    };

    static getEmployeeById = async (req, res) => {
        try {

            const employee = await prisma.user.findUnique({
                where: {
                    id: Number(req.params.id),
                },

                select: {
                    id: true,
                    name: true,
                    email: true,
                    department: true,
                    designation: true,
                    role: true,
                    isActive: true,
                    profileImage: true,
                    createdAt: true,
                },
            });

            if (!employee) {
                return res.send({
                    status: "failed",
                    message: "Employee not found",
                });
            }

            res.send({
                status: "success",
                employee: employee,
            });

        } catch (error) {
            console.log(error);

            res.send({
                status: "failed",
                message: "Unable to fetch employee",
            });
        }
    };
    static updateEmployee = async (req, res) => {
        try {
            const employeeId = Number(req.params.id);
            let { name, email, department, designation, isActive } = req.body;

            // Convert isActive string to boolean
            if (typeof isActive === 'string') {
                isActive = isActive === 'true';
            }

            const employee = await prisma.user.findUnique({
                where: { id: employeeId }
            });

            if (!employee) {
                return res.send({
                    status: "failed",
                    message: "Employee not found"
                });
            }

            // Only check for email conflict if email is being changed
            if (email !== employee.email) {
                const existingEmail = await prisma.user.findUnique({
                    where: { email }
                });

                if (existingEmail) {
                    return res.send({
                        status: "failed",
                        message: "Email already exists"
                    });
                }
            }

            let profileImage = employee.profileImage;

            if (req.file) {
                const result = await new Promise((resolve, reject) => {
                    const stream = cloudinary.uploader.upload_stream(
                        { folder: "employees" },
                        (error, result) => {
                            if (error) reject(error);
                            else resolve(result);
                        }
                    );
                    streamifier.createReadStream(req.file.buffer).pipe(stream);
                });
                profileImage = result.secure_url;
            }

            const updatedEmployee = await prisma.user.update({
                where: { id: employeeId },
                data: {
                    name,
                    email,
                    department,
                    designation,
                    isActive,
                    profileImage
                }
            });

            res.send({
                status: "success",
                message: "Employee updated successfully",
                employee: updatedEmployee
            });
        } catch (error) {
            console.log(error);
            res.status(500).send({
                status: "failed",
                message: "Unable to update employee",
                error: error.message
            });
        }
    };
static deleteEmployee = async (req, res) => {
    try {

        const employeeId = Number(req.params.id);

        const employee = await prisma.user.findUnique({
            where: {
                id: employeeId
            }
        });

        if (!employee) {
            return res.send({
                status: "failed",
                message: "Employee not found"
            });
        }

        await prisma.user.delete({
            where: {
                id: employeeId
            }
        });

        res.send({
            status: "success",
            message: "Employee deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.send({
            status: "failed",
            message: "Unable to delete employee"
        });
    }
};
static getMyProfile = async (req, res) => {
    try {

        const employee = await prisma.user.findUnique({
            where: {
                id: req.user.id
            },
            select: {
                id: true,
                name: true,
                email: true,
                department: true,
                designation: true,
                role: true,
                isActive: true,
                createdAt: true
            }
        });

        res.send({
            status: "success",
            employee
        });

    } catch (error) {
        console.log(error);

        res.status(500).send({
            status: "failed",
            message: "Unable to fetch profile"
        });
    }
}
static updateMyProfile = async (req, res) => {
    try {

        const {
            name,
            email,
            department,
            designation
        } = req.body;

        const existingEmail = await prisma.user.findFirst({
            where: {
                email,
                NOT: {
                    id: req.user.id
                }
            }
        });

        if (existingEmail) {
            return res.send({
                status: "failed",
                message: "Email already exists"
            });
        }

        const updatedProfile = await prisma.user.update({
            where: {
                id: req.user.id
            },
            data: {
                name,
                email,
                department,
                designation
            }
        });

        res.send({
            status: "success",
            message: "Profile updated successfully",
            employee: updatedProfile
        });

    } catch (error) {
        console.log(error);

        res.status(500).send({
            status: "failed",
            message: "Unable to update profile"
        });
    }
}


}


module.exports = EmployeeController;