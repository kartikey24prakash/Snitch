import jwt from "jsonwebtoken";
import {config} from "../config/config.js";

import userModel from "../models/user.model.js";

export const authenticateSeller = async (req, res, next)=>{
    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({message:"Unauthorized"})
    }

    try{
        const decodeded = jwt.verify(token,config.JWT_SECRET);
        const user = await userModel.findById(decodeded.id);

        if(!user){
            return res.status(401).json({message:"Unauthorized"})
        }
        if(user.role !== "seller"){
            return res.status(403).json({message:"Forbidden"})
        }

        req.user = user;
        next();
    }catch(error){
        console.error("Error in authenticateSeller middleware", error);
        return res.status(401).json({message:"Unauthorized"})
    }
}