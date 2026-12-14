
import { Response, Request, NextFunction } from "express"

 const successResponse = (fn : Function)=>{
    return async(req : Request , res : Response , next : NextFunction)=>{
        const result = await fn(req,res,next);
        if(res.headersSent) return; 
        const {data = undefined , message = "done" , statusCode = 200 , meta = undefined} = result ?? {};
        return res.status(statusCode).json({
             meta,
            statusCode,
            message , 
            data
           
        })
    }
}

export default successResponse

