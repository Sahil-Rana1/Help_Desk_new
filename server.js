import { connect } from "node:http2";
import { connection } from "./config/connection.js";
import express from 'express'
import dotenv from 'dotenv/config'
import morgan from "morgan";
import path from "path";


//routers
import router from "./routes/auth.route.js";
import ticketRouter from "./routes/ticket.route.js";
import commentRouter from "./routes/comment.route.js";
import adminRouter from "./routes/admin.route.js";

import cookieParser from "cookie-parser";

const app = express()

app.use(morgan("dev"))
app.use(cookieParser())
app.use(express.json())

app.use(router)
app.use(ticketRouter)
app.use('/tickets',commentRouter)
app.use('/admin',adminRouter)



connection().then(()=>{
    console.log("Connected !")
})

app.listen(process.env.PORT,()=>{
    console.log(`Running On Port ${process.env.PORT} !`)
})