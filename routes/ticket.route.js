import { Router } from "express";

import { assignAgent, changeStatus, createTicket, deleteTicket, getTicket, getTicketById } from "../controllers/ticket.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";
import { getFile } from "../controllers/fileUpload.controller.js";
// import { attachFile } from "../controllers/fileUpload.controller.js";

const ticketRouter = Router()

ticketRouter.post("/tickets",auth,upload.single("file"),createTicket)
ticketRouter.get("/tickets",auth,getTicket)
ticketRouter.get("/tickets/:id",auth,getTicketById)

ticketRouter.patch("/tickets/:id/status/:status",auth,changeStatus)
ticketRouter.patch("/tickets/:id/assign",auth,assignAgent)
ticketRouter.delete("/tickets/delete/:id/",auth,deleteTicket)

ticketRouter.get("/ticket/:id/getFile", auth,getFile)


// file upload 
// ticketRouter.post('/ticket/:id/attachment/',auth,upload.single("file"),attachFile)


export default ticketRouter