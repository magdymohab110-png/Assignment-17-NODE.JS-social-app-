import * as z from "zod"
import { generalRules } from "../../common/utils/generalRules.js"

//============================================== sign up schema ==========================================

export const signUpSchema = {
    body : z.object({
        fName : generalRules.fName,
        lName : generalRules.lName,
        email : generalRules.email,
        password : generalRules.password,
        cPassword : generalRules.cPassword,
        gender : generalRules.gender.optional(),
        phone : generalRules.phone.optional()
    })
    .superRefine((v,ctx)=>{
        if(v.password !== v.cPassword){
            ctx.addIssue({
                code : "custom",
                message : "password and cPassword must be the same",
                origin : ["cPassword"]
            })
        }
    }) 
    
}

//============================================== confirm email schema ==========================================
export const confirmEmailSchema={
    body : z.object({
        email : generalRules.email,
        otp : generalRules.otp
    })
}

//============================================== sign in schema ==========================================
export const signInSchema = {
    body : z.object({
        email : generalRules.email,
        password : generalRules.password
    })
}

//============================================== resend otp schema ==========================================
export const reSendOtpSchema = {
    body : z.strictObject({
        email : generalRules.email,
    })
}