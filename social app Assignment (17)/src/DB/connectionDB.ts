import mongoose from "mongoose"
import {DB_URI_ONLINE } from "../config/config.service.js"

// NOTE : WE DO IN SAME  Assignment_16_social_app IN ASSIGNMENT 17

const connectionDB = async()=>{
    await mongoose.connect(DB_URI_ONLINE).then(()=>{
        console.log("DB connected successfully");
    }).catch(()=>{
        console.log("DB failed to connect");
    })
}

export default connectionDB