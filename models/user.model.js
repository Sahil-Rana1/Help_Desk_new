import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    name : String,
    email : String,
    password : String,
    role :{
        type : String,
        enum:["customer","agent","admin"],
        default : "customer"
    },
    isActive:{
        type : Boolean,
        default:true
    }
},
{
    timestamps : true
}

)

const user = mongoose.model("user",userSchema)

export default user