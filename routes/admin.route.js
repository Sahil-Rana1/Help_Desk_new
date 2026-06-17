import { Router } from "express";

import { auth } from "../middlewares/auth.middleware.js";
import { byAgent, byStatus, deleteUser, getAllUsers, overview, slaBreach, upldateUser } from "../controllers/admin.controller.js";
import { autoAssignment } from "../controllers/ticket.controller.js";

const adminRouter = Router()

adminRouter.get('/users',auth,getAllUsers)
adminRouter.patch('/users/:id',auth,upldateUser)
adminRouter.delete('/users/:id',auth,deleteUser)


// analytics
adminRouter.get('/users/analytics/overview',auth,overview)
adminRouter.get('/users/analytics/byStatus',auth,byStatus)
adminRouter.get('/users/analytics/byAgent',auth,byAgent)
adminRouter.get('/users/analytics/slaBreach',auth,slaBreach)


adminRouter.get('/users/analytics/autoAssign',auth,autoAssignment)




export default adminRouter