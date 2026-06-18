import comment from "../models/comments.model.js"
import ticket from "../models/ticket.model.js"
import multer from "multer"
import user from "../models/user.model.js"
import { sendEmail } from "../utils/emailService.js"


export const addComment = async (req,resp) => {

    try {
        
        const {body,isInternal} = req.body
    
        const tkt = await ticket.findById(req.params.id)
    
        if(!tkt){
            return resp.status(404).json({
                message : "Ticket Not Found !"
            })
        }
    
        if(req.user.role==="customer" && isInternal===true){
            return resp.status(500).json({
                message : "Customer Can Not Create Internal Comments !"
            })
        }

        if(tkt.createdBy.toString()!==req.user.id){
            return resp.status(403).json({
                message : "Access Denied !"
            })
        }
    
        const data = await comment.create({
            ticket : tkt._id,
            author : req.user.id,
            body,
            isInternal,
            attechments:req.file ? req.file.path : null
        })
    

        const customer = await user.findById(tkt.createdBy)

        await sendEmail(
        customer.email,
        "Comment Added!",
        `Comment added to your ticket :
        ${body}`
        );


        resp.status(200).json({
            message : "Comment Added !",
            data : data
        })

        // send email 

        


    } catch (error) {
        resp.status(500).json({
            error : error.message
        })
    }

}

export const getComments = async (req,resp) => {
    try {


        const tkt = await ticket.findById(req.params.id)

        if(!tkt){
            return resp.status(404).json({
                message : "comment Not Found !"
            })
        }

        if(req.user.role==="customer" && tkt.createdBy.toString()!==req.user.id){
            return resp.status(403).json({
                message : "Access Denied !"
            })
        }

        let cmnt      
        if(req.user.role==="customer"){
            cmnt = await comment.find({ticket:req.params.id, isInternal : false})

        }else{
            cmnt =  await comment.find({ticket:req.params.id})
        }

        resp.status(200).json({
            message : "comments Fetched !",
            length:cmnt.length,
            dta : cmnt
        })

    } catch (error) {
        resp.status(500).json({
            error : error.message
        })
    }

}

