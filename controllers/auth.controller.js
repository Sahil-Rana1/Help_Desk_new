import mongoose from "mongoose";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import cookieParser from 'cookie-parser';


import user from "../models/user.model.js";

export async function register(req,resp){

    try{

    const {name, email, password, role} = req.body

    if(!name || !email || !password || !role){
        return resp.status(400).json({
            message : "All Fields Are Required !"
        })
    }

    const isExist = await user.findOne({email})

    if(isExist){
        return resp.status(400).json({
            message : "User Already Exists !"
        })
    }

    const hashed = await bcrypt.hash(password,10)
    
    const data = await user.create({
        name,
        email,
        password : hashed,
        role        
    })

    resp.status(201).json({
        message : "User Registered !",
        Data : data
    })
    }catch(error){
        resp.status(400).json({
            error : error.message
        })
    }
}


export async function login(req,resp){
    const {email,password} = req.body

    if(!email || !password){
        resp.status(400).json({
            message : "All Fields Are Required !"
        })
    }

    const us = await user.findOne({email})

    if(!us){
        return resp.status(404).json({
            message : "User Not Found !"
        })
    }

    const isMatched = await bcrypt.compare(password, us.password)

    if(!isMatched){
        return resp.status(400).json({
            message : "Invalid Credentials !"
        })
    }

    const accessToken = jwt.sign({id:us._id, role:us.role},process.env.SECRET_KEY,{expiresIn:"1d"})

    resp.cookie("accessToken", accessToken,{
        httpOnly : true,
    })

    resp.status(200).json({
        message : "Login SuccessFully !",
        accessToken
    })
}

export async function getMe(req,resp){
    try{
        const data = await user.findById(req.user.id).select("-password")
        resp.status(201).json({
            message : "Data Retrieved !",
            data : data
        })
    }catch(error){
        resp.json({
            error: error.message
        })
    }
}