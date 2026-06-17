import { Router } from "express";


import { auth } from "../middlewares/auth.middleware.js";
import { addComment, getComments } from "../controllers/comment.controller.js";
import upload from "../middlewares/multer.middleware.js";

const commentRouter = Router()

commentRouter.post('/:id/addComment',upload.single("file"),auth,addComment)
commentRouter.get('/:id/getComment',auth,getComments)

export default commentRouter