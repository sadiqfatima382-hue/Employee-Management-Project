const prisma = require("../config/prisma");


class DashboardController {
//     static getDashboardStats = async (req, res) => {
//         try {
//             const totalEmployees = await prisma.user.count({
//                 where: {
//                     role: "EMPLOYEE"
//                 }
//             });

//             const activeEmployees = await prisma.user.count({
//                 where: {
//                     role: "EMPLOYEE",
//                     isActive: true
//                 }
//             });
//             const firstDayofMonth = new Date(
//                 new Date().getFullYear(),
//                 new Date().getMonth(), 
//                 1
//             );
//             const newEmployeesThisMonth= await prisma.user.count({
//                 where: {
//                     role: "EMPLOYEE",
//                     createdAt:{
//                         gte: firstDayofMonth
//                     }
//                 }

//             });
//              return res.send({ "status": "success", totalEmployees,activeEmployees, newEmployeesThisMonth });
            
//         } catch (error) {
//              console.log(error);
//               return res.status(500).send({
//                 "status": "failed", "message": "Unable to fetch dashboard data"});
             
//         }

//     }
    
// }
static getDashboardStats = async (req, res) => {
    try {
        const totalEmployees = await prisma.user.count({
            where: { role: "EMPLOYEE" }
        });

        const activeEmployees = await prisma.user.count({
            where: { role: "EMPLOYEE", isActive: true }
        });

        const inactiveEmployees = await prisma.user.count({
            where: { role: "EMPLOYEE", isActive: false }
        });

        return res.send({
            status: "success",
            totalEmployees,
            activeEmployees,
            inactiveEmployees
        });

    } catch (error) {
        console.log(error);
        return res.send({
            status: "failed",
            message: "Unable to load dashboard stats"
        });
    }
};}
module.exports=DashboardController;