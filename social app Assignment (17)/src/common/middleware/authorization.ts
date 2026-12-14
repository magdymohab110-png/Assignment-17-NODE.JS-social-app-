import { NextFunction, Request, Response } from "express"
import { RoleEnum } from "../enum/user.enum.js"
import { AppError } from "../utils/globalErrorHandling.js";
import { GraphQLError } from "graphql";

// ============================================= authorization =======================================================
export const authorization = (roles : RoleEnum[] = [])=>{
    return(req : Request, res : Response,next: NextFunction)=>{
        if(!roles.includes(req.user.role)){
            throw new AppError("unAuthorized" , 401);

        }
        next();
    }
}

// ============================================= authorization gql =======================================================

export const authorization_gql = (userRole : RoleEnum , allowRoles : RoleEnum[] = [])=>{
        if(!allowRoles.includes(userRole)){
            throw new GraphQLError("unAuthorized" , {
                extensions :{
                    code : "forbidden",
                    http : {code : 403}
                }
            })

        }
}