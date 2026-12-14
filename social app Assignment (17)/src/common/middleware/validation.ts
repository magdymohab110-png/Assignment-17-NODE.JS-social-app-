
import type { Request , Response , NextFunction } from "express"
import {ZodType} from "zod"
import { AppError } from "../utils/globalErrorHandling.js";



type ReqType = keyof Request;
type SchemaType = Partial<Record<ReqType , ZodType>>;
export const Validation = (schema : SchemaType) =>{
    return (req : Request , res : Response , next : NextFunction) =>{
        
        const errorResult = [];
        
        for (const key of Object.keys(schema) as ReqType[]) {

        if(req?.file) req.body.attachment = req?.file;
        if(req?.files) req.body.attachments = req?.files;
            
        if(!schema[key]) continue;
        
            const result = schema[key].safeParse(req[key]);  
        if(!result.success){
            errorResult.push(result.error.message);
        }

        }

        if(errorResult.length > 0){
            throw new AppError(JSON.parse(errorResult.join(",")));
        }

        next();
    }
}
