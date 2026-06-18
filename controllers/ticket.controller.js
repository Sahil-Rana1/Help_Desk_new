
import ticket from "../models/ticket.model.js";
import user from "../models/user.model.js";
import multer from "multer";
import path from "path";
import { sendEmail } from "../utils/emailService.js";


export async function createTicket(req,resp){
    const {title,description,status,priority} = req.body

    if(!title || !description){
        return resp.status(500).json({
            message : "title and descriptions are required !"
        })
    }

    // admin condition...
    // ....
    // ...
    
    // response and resolution deadline
    let responseDeadline;
    let resolutionDeadline;

    const date = new Date()

    if(priority==="low"){
        responseDeadline = date.getTime()+(24*60*60*1000)
        resolutionDeadline = date.getTime()+(72*60*60*1000)
    }
    if(priority==="medium"){
        responseDeadline = date.getTime()+(8*60*60*1000)
        resolutionDeadline = date.getTime()+(24*60*60*1000)
    }
    if(priority==="high"){
        responseDeadline = date.getTime()+(4*60*60*1000)
        resolutionDeadline = date.getTime()+(8*60*60*1000)
    }
    if(priority==="urgent"){
        responseDeadline = date.getTime()+(1*60*60*1000)
        resolutionDeadline = date.getTime()+(4*60*60*1000)
    }

    // autoAssignment()    
        const agents =await ticket.aggregate([
            {
                $match:{
                    status :{
                        $in : ["open","in_progress","waiting"]
                    }
                }
            },
                {
                $group:{
                    _id:"$AssignedTo",
                    count : {$sum:1}
                }
            },
            {
                $sort: { count: 1 } // least loaded agent first
            }
        ])  
        const leastLoadedAgent = agents[0]

        // resp.status(200).json({
        //     message : "Agents With Number Of Open Tickets !",
        //     data : agents
        // })

    
    const data = await ticket.create({
        title,
        description,
        priority,
        createdBy: req.user.id,      // Logined User !
        attechments : req.file ? [req.file.path] : null,
        responseDeadline : responseDeadline,
        resolutionDeadline : resolutionDeadline,
        AssignedTo : leastLoadedAgent ? leastLoadedAgent._id : null
    })

    resp.status(200).json({
        message : "Ticket Created !",
        data: data 
    })

    // email 
    const us = await user.findById(req.user.id)
    await sendEmail(us.email,"Ticket Created !","Your Ticket Have Been Receieved !")

    let assignedAgent = null

    if(leastLoadedAgent){
        assignedAgent = await user.findById(leastLoadedAgent._id)
    }

    await sendEmail(assignedAgent.email,"New Ticket Received !"," A New Ticket Has Been Assigned To You")

}

export async function getTicket(req,resp){
    try{
        const query = {}

        if(req.user.role==="customer"){
            // const data = await ticket.find({createdBy:req.user.id})
            query.createdBy = req.user.id;
        }

        if(req.query.status){
            query.status = req.query.status
        }
        if(req.query.priority){
            query.priority = req.query.priority
        }

        const data = await ticket.find(query)

        resp.status(200).json({
            message : "Tickets Fetched !",
            length:data.length,
            data : data
        })
    }catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}

export async function getTicketById(req,resp){
    try {
        const tkt = await ticket.findById(req.params.id)
        if(!tkt){
            resp.status(500).json({
                message : "Ticket Not Found !"
            })
        }

        // ticket login user and created by user is not same 
        if(req.user.role==="customer" && tkt.createdBy.toString()!==req.user.id){
            return resp.status(403).json({
                message : "Accesss Denied !"
            })
        }

        resp.status(200).json({
            message : "Ticket Fetched !",
            ticket : tkt
        })

    }
    catch (error) {
    return resp.status(500).json({
        error: error.message
    });
}
    
}

export async function changeStatus(req,resp){

    try{
        if(req.user.role==="customer"){
            return resp.status(500).json({
                message : "Only Admin And Agents Can Change the Status !"
            })
        }   

        const tkt = await ticket.findById(req.params.id)

        if(!tkt){
            return resp.status(404).json({
                message : "Ticket Not Found !"
            })
        }

        const currStatus = tkt.status
        const paramStatus = req.params.status

        const allowed = {
            open: ["in_progress", "closed"],
            in_progress: ["waiting", "resolved", "open"],
            waiting: ["in_progress", "closed"],
            resolved:["closed","in_progress"],
            closed:[]
        }

        const isAllowed = allowed[currStatus].includes(paramStatus)
        
        if(!isAllowed){
            return resp.status(500).json({
                message : `Can not change status from ${currStatus} to ${paramStatus}`
            })
        }

        tkt.status = paramStatus

        if(tkt.status==="resolved"){
            tkt.resolvedAt = new Date()
        }

        await tkt.save()

        // send email

        const customer = await user.findById(tkt.createdBy)
        await sendEmail(
        customer.email,
        "Status Changed!",
        `Your Ticket's Status Have Been Changed From ${currStatus} to ${paramStatus}!`
        );

        resp.status(200).json({
            message : "Status Upldated",
            data : tkt
        })


    //     let msgCustomer = null


        // await sendEmail(tkt.createdBy,"Status Changed !",`Your Ticket's Status Have Been Changed From ${currStatus} to ${paramStatus} !`)


        // console.log(currStatus)
        // console.log(paramStatus)

    }catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}

export async function assignAgent(req,resp){
    try{
        if(req.user.role==="customer"){
            return resp.status(500).json({
                message : "Only Admin And Agents Can Assign Agents !"
            })
        }   

        const tkt = await ticket.findById(req.params.id)

        if(!tkt){
            return resp.status(404).json({
                message : "Ticket Not Found !"
            })
        }

        const {agentId} = req.body
        const agent = await user.findOne({_id:agentId, role:"agent"})

        if(!agent){
            return resp.status(404).json({
                message : "Agent Not Found !"
            })
        }

        tkt.AssignedTo = agentId
        tkt.save()

        resp.status(200).json({
            message : "Agent Assigned Successfully !",
            data : tkt
        })

        // const us = await user.findById(req.user.id)
        // await sendEmail(us.email,"Agent Have Been Assigned For Issue !")

    }catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}


export async function deleteTicket(req,resp){
    try {
        if(req.user.role!=="admin"){
            return resp.status(500).json({
                message : "Only Admin Can Delete The Tickets !"
            })
        }

        const tkt = await ticket.findById(req.params.id)

        if(!tkt){
            return resp.status(404).json({
                message : "Ticket Not Found !"
            })
        }

        await ticket.findByIdAndDelete(req.params.id)
        // tkt.save()

        resp.status(200).json({
            message : "ticket deleted !"
        })

    } catch (error) {
        resp.status(500).json({
            error : error.message
        })
    }
    
}


// for tesing purpose
export async function autoAssignment(req,resp){
    const agents =await ticket.aggregate([
            {
                $match:{
                    status :{
                        $in : ["open","in_progress","waiting"]
                    }
                }
            },
                {
                $group:{
                    _id:"$AssignedTo",
                    count : {$sum:1}
                }
            },
            {
                $sort: { count: 1 } // least loaded agent first
            }
        ])

        resp.json({
            data : agents
        })
}




