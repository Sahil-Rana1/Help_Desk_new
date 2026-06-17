import ticket from "../models/ticket.model.js"
import user from "../models/user.model.js"

export const getAllUsers = async (req,resp) => {
    try{
        if(req.user.role !== "admin"){
            return resp.status(500).json({
                message : "Access Denied ! Only Admin Can See All the Users !"
            })
        }

        const  allUsers = await user.find().select("-password")

        resp.status(201).json({
            message : "Users Retrieved",
            length : allUsers.length,
            data : allUsers
        })
    }catch(error){
        resp.status(500).json({
            error : error.message
        })

    }
}


export const upldateUser = async (req,resp) => {
    try{
        if(req.user.role !== "admin"){
            return resp.status(500).json({
                message : "Access Denied ! Only Admin Can Update the Users !"
            })
        }

            // const {role, isActive} = req.body

            const data = await user.findByIdAndUpdate(req.params.id,req.body,{new:true})

            if(!data){
                return resp.status(404).json({
                    message : "User not found !"
                })
            }
            resp.status(201).json({
                message : "User Updated !",
                data : data
            })
        }
        catch(error){
        resp.status(500).json({
            error : error.message
        })

    }
}

export const deleteUser = async (req,resp) => {
    try{
        if(req.user.role !== "admin"){
            return resp.status(500).json({
                message : "Access Denied ! Only Admin Can Update the Users !"
            })
        }

            // const {role, isActive} = req.body

            const data = await user.findByIdAndDelete(req.params.id)

            if(!data){
                return resp.status(404).json({
                    message : "User not found !"
                })
            }

            resp.status(201).json({
                message : "User Deleted !",
                data : data
            })
        }
        catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}



// Analytics EndPoints ......

export const overview =  async (req,resp) => {
    try{
        if(req.user.role !== "admin"){
            return resp.status(500).json({
                message : "Access Denied ! Only Admin Can See the overview !"
            })
        }

            const count = await ticket.countDocuments()
            const openTickets = await ticket.countDocuments({status:"open"})

            // resolved today
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const resolvedToday = await ticket.countDocuments({status:"resolved",resolvedAt: {$gte: startOfToday}})

            // avg resolution time

            let avgResolutionTime = 0
            let tkts = await ticket.find({status:"resolved"})

            let totalTime = 0
            tkts.forEach(tkt => {
                const diff = tkt.resolvedAt - tkt.createdAt
                totalTime += diff
            });

            if (tkts.length > 0) {
                avgResolutionTime = (totalTime / tkts.length)/(1000*60*60);    // 36 lak miliscond in one hours
            }

            resp.status(200).json({
                message : "Data fetched !",
                ticketCount : count,
                openTickets: openTickets,
                resolvedToday : resolvedToday,
                avgResolutionTime: avgResolutionTime.toFixed(2)+" hours",
            })
        }
        catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}


export const byStatus =  async (req,resp) => {
    try{
        if(req.user.role !== "admin"){
            return resp.status(500).json({
                message : "Access Denied ! Only Admin Can See the overview !"
            })
        }

        const data = await ticket.aggregate([
            {
                $group:{
                    _id:"$status",
                    count : {
                        $sum:1
                    }
                }
            }
        ])

            
            resp.status(200).json({
                message : "Data fetched !",
                data : data
            })
        }
        catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}


export const byAgent =  async (req,resp) => {
    try{
        if(req.user.role !== "admin"){
            return resp.status(500).json({
                message : "Access Denied ! Only Admin Can See the overview !"
            })
        }

        const data = await ticket.aggregate([
            {
                $match:{
                    AssignedTo :{
                        $ne : null
                    }
                }
            },
                {
                $group:{
                    _id:"$AssignedTo",
                    count : {$sum:1}
                }
            }
        ])  
            resp.status(200).json({
                message : "Data fetched !",
                data : data
            })
        }
        catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}

export const slaBreach =  async (req,resp,next) => {
    try{
        if(req.user.role !== "admin"){
            return resp.status(500).json({
                message : "Access Denied ! Only Admin Can View !"
            })
        }

        // check overdueration

        const slaBreached = await ticket.find({
            resolutionDeadline:{
                $lt: new Date()
            },

            status:{
                $nin :[
                    "resolved",
                    "closed"
                ]
            }
        })

        if(slaBreached.length>0){
        resp.status(200).json({
            message : "SLA Breached !",
            data : slaBreached
        })
        }else{
            resp.status(200).json({
            message : "No SLA Breached !",
        })
        }
    
        }catch(error){
        resp.status(500).json({
            error : error.message
        })
    }
}




