import z from "zod";
import { generalRules } from "../../common/utils/generalRules.js";

// =================================== create comment schema ================================================


export const createCommentSchema = {
body : z.object({
    content : generalRules.content.optional(),
    attachments : z.array(generalRules.file).optional(),
    tags : z.array(generalRules.id).optional(),
    postId : generalRules.id
}).superRefine((v,ctx)=>{
    if(!v.content && !v.attachments){
        ctx.addIssue({
            code : "custom",
             message : "content is required",
            path: ["content"]
        })
    }

    if(v?.tags?.length){
        const uniqueTags = new Set(v.tags);
        if(v.tags.length !== uniqueTags.size){
            ctx.addIssue({
                code : "custom",
                message : "Duplicate on tags id",
                path : ["tags"]
            })
        }
    }
})
}

// =================================== create replay comment schema ================================================

export const createReplayCommentSchema = {
body : z.object({
    content : generalRules.content.optional(),
    attachments : z.array(generalRules.file).optional(),
    tags : z.array(generalRules.id).optional(),
    commentId : generalRules.id.optional(),
    postId : generalRules.id
}).superRefine((v,ctx)=>{
    if(!v.content && !v.attachments){
        ctx.addIssue({
            code : "custom",
             message : "content is required",
            path: ["content"]
        })
    }

    if(v?.tags?.length){
        const uniqueTags = new Set(v.tags);
        if(v.tags.length !== uniqueTags.size){
            ctx.addIssue({
                code : "custom",
                message : "Duplicate on tags id",
                path : ["tags"]
            })
        }
    }
})
}

// =================================== update comment schema ================================================
export const updateCommentSchema = {
body : z.object({
    content : generalRules.content.optional(),
    attachments : z.array(generalRules.file).optional(),
    tags : z.array(generalRules.id).optional(),
    removeFiles : z.array(z.string()).optional(),
    removeTags : z.array(generalRules.file).optional()
}).superRefine((v,ctx)=>{
    if(!v.content && !v.attachments){
        ctx.addIssue({
            code : "custom",
             message : "content is required",
            path: ["content"]
        })
    }

    if(v?.tags?.length){
        const uniqueTags = new Set(v.tags);
        if(v.tags.length !== uniqueTags.size){
            ctx.addIssue({
                code : "custom",
                message : "Duplicate on tags id",
                path : ["tags"]
            })
        }
    }
}) ,
params : z.strictObject({
    commentId : generalRules.id
})
}

// =================================== like comment schema ================================================
export const likeCommentSchema ={
    params : z.strictObject({
        commentId : generalRules.id
    })
}

// =================================== get specific comment schema ================================================
export const getSpecifcCommentSchema ={
    params : z.strictObject({
        commentId : generalRules.id
    })
}


// =================================== get specific comment schema ================================================
export const deleteCommentSchema ={
    params : z.strictObject({
        commentId : generalRules.id
    })
}