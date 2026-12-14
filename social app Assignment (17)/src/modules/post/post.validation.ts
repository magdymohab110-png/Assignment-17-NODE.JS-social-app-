import z from "zod";
import { AllowCommentEnum, AvaliablitiyEnum } from "../../common/enum/post.enum.js";
import { generalRules } from "../../common/utils/generalRules.js";

// =================================== create post schema ================================================
export const createPostSchema = {
    body : z.object({
        content : z.string().min(1).trim().optional(),
        attachments : z.array(generalRules.file).optional(),
        allowCommnet : z.enum(AllowCommentEnum).default(AllowCommentEnum.allow),
        availability : z.enum(AvaliablitiyEnum).default(AvaliablitiyEnum.public),
        tags : z.array(generalRules.id).optional()
    }).superRefine((v , ctx)=>{
        if(!v.content && !v.attachments?.length){
            ctx.addIssue({
                code : "custom",
                message : "content is required",
                path: ["content"]
            })
        }

        if(v.tags?.length){
            const uniqueTags = new Set(v.tags); 
            if(v.tags?.length !== uniqueTags.size){ 
           ctx.addIssue({
                code : "custom",
                message : "Duplicate on tags id",
                path : ["tags"]
            })
            }
            
        }
    })
}

// =================================== update post schema ================================================

export const updatePostSchema = {
    body : z.object({
        content : z.string().min(1).trim().optional(),
        attachments : z.array(generalRules.file).optional(),
        allowCommnet : z.enum(AllowCommentEnum).default(AllowCommentEnum.allow),
        availability : z.enum(AvaliablitiyEnum).default(AvaliablitiyEnum.public),
        tags : z.array(generalRules.id).optional(),
        removeTags : z.array(generalRules.id).optional(),
        removeFiles : z.array(z.string()).optional()
    }).superRefine((v , ctx)=>{
        if(!v.content && !v.attachments?.length){
            ctx.addIssue({
                code : "custom",
                message : "content is required",
                path: ["content"]
            })
        }

        if(v.tags?.length){
            const uniqueTags = new Set(v.tags); 
            if(v.tags?.length !== uniqueTags.size){ 
           ctx.addIssue({
                code : "custom",
                message : "Duplicate on tags id",
                path : ["tags"]
            })
            }
            
        }
    })
}

// =================================== like post schema ================================================

export const likePostSchema = {
    params : z.strictObject({
        postId : generalRules.id
    }),
    query : z.object({
        flag : z.string().optional()
    }).refine((v) => v.flag === undefined || v.flag === "like" || v.flag === "dislike")

}

// =================================== get specific post schema ================================================
export const getSpecificPostSchema = {
      params : z.strictObject({
        postId : generalRules.id
    })
}

// =================================== delete post schema ================================================
export const deletePostSchema = {
      params : z.strictObject({
        postId : generalRules.id
    })
}