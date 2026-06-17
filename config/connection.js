import mongoose from 'mongoose'

export async function connection(req,resp){
    try{
        await mongoose.connect(process.env.MONGO_URL)
        console.log("DataBase Connected !")
        
    }catch(error){
        console.log("Error Occured !", error.message)  
    }
}