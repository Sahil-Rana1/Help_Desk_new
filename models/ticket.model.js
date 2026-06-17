import mongoose, { mongo } from "mongoose";
// import user from "../models/user.model.js";

const ticketSchema = mongoose.Schema({
    title : String,
    description : String,
    status : {
        type:String,
        enum:["open","in_progress","waiting","resolved","closed"],
        default:"open"
    },
    priority :{
        type : String,
        enum:["low","medium","high","urgent"],
        default:"medium"
    },
    createdBy : {
        type : mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    AssignedTo : {
        type : mongoose.Schema.Types.ObjectId,
        ref:"user",
        default : null

    },
    attechments : {
     type : [String],
     default : []
    },

    resolvedAt: {
        type: Date,
        default: null
    },

    responseDeadline:{
        type : Date,
        default: null
    },
    resolutionDeadline:{
        type : Date,
        default: null
    }
},
{
    timestamps:true
}
)

const ticket = mongoose.model("ticket",ticketSchema)

export default ticket