import mongoose from "mongoose";



const commentSchema = mongoose.Schema({
    ticket :{
        type :mongoose.Schema.Types.ObjectId,
        ref:"ticket"
    },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref : "user"
    },
    body : String,
    isInternal :{
        type : Boolean,
        default : false
    },
    attechments : [String]
},
{
    timestamps : true
}
)

const comment = mongoose.model("comment",commentSchema)

export default comment