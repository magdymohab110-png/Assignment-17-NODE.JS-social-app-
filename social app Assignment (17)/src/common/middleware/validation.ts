
import type { Request , Response , NextFunction } from "express"
import {ZodType} from "zod"
import { AppError } from "../utils/globalErrorHandling.js";
import { GraphQLError } from "graphql";



type ReqType = keyof Request;
type SchemaType = Partial<Record<ReqType , ZodType>>;

// =================================== validation ==========================================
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

// =================================== validation gql ==========================================
export const Validation_gql = async(schema : ZodType , data : any)=>{
    const result = schema.safeParse(data);
    if(result.error?.message) throw new GraphQLError("Validation error",{
        extensions :{
            message : JSON.parse(result.error.message)
        }
    })

    return true
}