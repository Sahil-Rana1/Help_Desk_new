import comment from "../models/comments.model.js"
import ticket from "../models/ticket.model.js"


export const getFile = async (req,resp) =>{
    try {
        const tkt = await ticket.findById(req.params.id)
        // const cmnt = await comment.findById(req.params.id)

        if(!tkt){
            return resp.status(404).json({
                message : "Ticket Not Found !"
            })
        }
    
        // tkt.attechments.push(req.file.path)
        // await tkt.save()
    
        resp.status(200).json({
            attechments : tkt.attechments
        })

    } catch (error) {
        resp.status(500).json({
            error : error.message
        })
    }
}



