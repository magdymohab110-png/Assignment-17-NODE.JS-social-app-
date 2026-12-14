import { Types } from "mongoose";
import { AllowCommentEnum } from "../../common/enum/post.enum.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";
import { postAvaliability } from "../../common/utils/post.avaliability.js";
import successResponse from "../../common/utils/success.response.js";
import commentRepository from "../../DB/repositories/comment.repository.js";
import PostRespository from "../../DB/repositories/post.respository.js";
import UserRepository from "../../DB/repositories/user.repository.js";
import { S3Service } from './../../common/service/s3.service';
import RedisService from "../../DB/redis.connection.js"
import { randomUUID } from "node:crypto";
import notificationService from "../../common/service/notification.service.js";
import { NextFunction, Request, Response } from "express";
import { IComment } from "../../DB/models/comment.model.js";
import { notifyUser } from "../../common/utils/notify.js";
import { NotificationFromEnum, NotificationTypeEnum } from "../../common/enum/notification.enum.js";
import notificationRepository from "../../DB/repositories/notification.repository.js";



class CommentServices{
    private readonly _userRepo = UserRepository;
    private readonly _postRepo = PostRespository;
    private readonly _commentRepo = commentRepository;
    private readonly s3Service = new S3Service();
        private readonly _notificaitonRepo = notificationRepository;
    

    constructor(){}
   // ============================================ create comment ===============================================

        createComment = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
            const {postId, content, tags} = req.body;
            
            const post = await this._postRepo.findOne({
                filter : {_id : postId , $or :[...postAvaliability(req)] , allowComment : AllowCommentEnum.allow}
            });

            if(!post) throw new AppError("post not exist or y cant comment on this post" , 400);
            

            let mentions : Types.ObjectId[] = [];
            // 1) check tags
            if(tags?.length){
                const users = await this._userRepo.find({
                    filter : {
                        _id : {$in : tags}
                    }
                })

                if(users.length !== tags.length){
                    throw new AppError("some id tages not exists" , 400);
                }

                for (const user of users) {
                    if(req.user._id.toString() == user._id.toString()) throw new AppError("you can not tag yourself" , 400);
                    mentions.push(user._id);
                }
            }

        
            const folderId = randomUUID();

            let urls : string[] = [];

            
            if(req.files?.length){
                urls = await this.s3Service.uploadFiles({
                    path : `users/${req.user._id}/post/${post.folderId}/comment/${folderId}`,
                    files : req.files as Express.Multer.File[]
                }) as string[]
            }
                
            const comment = await this._commentRepo.create({
                content,
                folderId,
                createdBy : req.user._id,
                postId,
                attachments : urls,
                tags : mentions
            } as Partial<IComment>)

            
            if(!comment){
            await this.s3Service.deleteUploadFiles(urls);
            throw new AppError("fail to create comment" , 400);    
        }
        
            if(tags?.length){
            const taggedUsers = await this._userRepo.find({
                filter : {_id : {$in : tags}}
            })

            for (const user of taggedUsers) {
                    await notifyUser({
            recipient : user._id,
            sender : req.user._id ,
            senderName : req.user.fName ,
            type : NotificationTypeEnum.tag,
            targetId : comment._id,
            fromModel : NotificationFromEnum.comment,
            message : "tagged you in a comment"
        })  }

            }

            return {
                data : comment,
                message : "comment created successfully",
                statusCode : 201
            }
            

        })

        // ============================================ create replay comment ===============================================

        createReplayComment = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
            const {postId, content, tags} = req.body;
            const {commentId} = req.params;

            const commentExist = await this._commentRepo.findOne({
                filter : {_id : commentId},
                options :{
                populate :[{ path: "postId" 
                    , match :{
                        _id : postId 
                        , $or :[...postAvaliability(req)] 
                        , allowComment : AllowCommentEnum.allow
                    }
                }]
                }
            });

            if(!commentExist?.postId) throw new AppError("comment not exist or invalid post id" , 400);
            
            let mentions : Types.ObjectId[] = [];
        
            if(tags?.length){
                const users = await this._userRepo.find({
                    filter : {
                        _id : {$in : tags}
                    }
                })

                if(users.length !== tags.length){
                    throw new AppError("some id tages not exists" , 400);
                }

                for (const user of users) {
                    if(req.user._id.toString() == user._id.toString()) throw new AppError("you can not tag yourself" , 400);
                
                    mentions.push(user._id); 
                }
            }


            const folderId = randomUUID();

            let urls : string[] = [];

        

            if(req.files?.length){
                urls = await this.s3Service.uploadFiles({
                    path : `users/${req.user._id}/post/${(commentExist.postId as any).folderId}/comment/${folderId}`,
                    files : req.files as Express.Multer.File[] 
                
                }) as string[]
            }

            
            const comment = await this._commentRepo.create({
                content,
                folderId,
                createdBy : req.user._id,
                postId : commentExist.postId,
                commentId : commentExist._id,
                attachments : urls,
                tags : mentions
            } as Partial<IComment>)

            if(!comment){
            await this.s3Service.deleteUploadFiles(urls);
            throw new AppError("fail to create comment" , 400);    
        }


            if(tags?.length){
            const taggedUsers = await this._userRepo.find({
                filter : {_id : {$in : tags}}
            })

            for (const user of taggedUsers) {
                    await notifyUser({
            recipient : user._id,
            sender : req.user._id ,
            senderName : req.user.fName ,
            type : NotificationTypeEnum.tag,
            targetId : comment._id,
            fromModel : NotificationFromEnum.comment,
            message : "tagged you in a comment"
        })  }

            }




        return {
            data : comment,
            statusCode : 201,
            message : "replay commnet created successfully"
        }
        })

    // ======================================= update comment ==============================================
       updateComment = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        const { content , tags ,removeTags , removeFiles} = req.body;
        const {commentId} = req.params;

        const comment = await this._commentRepo.findOne({
            filter :{ _id : commentId ,
                createdBy : req.user._id
            },
            options :{
                populate : [{path : "postId"}]
            }
        })

        if(!comment){
        throw new AppError("comment not found" , 400);    
    }

    if(removeFiles?.length){
        const validFiles = removeFiles.filter((file : string)=>{
            return !comment?.attachments?.includes(file);
        })

        if(validFiles.length) throw new AppError("some of files y want delete not exist" , 400);
        await this.s3Service.deleteUploadFiles(removeFiles);

        comment.attachments = comment.attachments.filter((key : string)=>{
            return !removeFiles.includes(key);
        })
    }

    const updatedTags = new Set(comment.tags?.map(id => id.toString()));
    removeTags?.forEach((element : string)=>{
        updatedTags.delete(element);
    })



        if(tags?.length){
            const users = await this._userRepo.find({
                filter : {_id : {$in : tags}}
            });

            if(users.length !== tags.length) throw new AppError("some of tags id not exist" , 400);
            for (const user of users) {
                if(req.user._id.toString() == user._id.toString()) throw new AppError("you cant tag yourself" , 400);
            
                updatedTags.add(user._id.toString());
            }
        }

        comment.tags = [...updatedTags].map((id)=> Types.ObjectId.createFromHexString(id));

        if(req?.files?.length){
           let urls = await this.s3Service.uploadFiles({
            path : `users/${req.user._id}/post/${(comment.postId as any).folderId}/comment/${comment.folderId}`,
            files : req.files as Express.Multer.File[]
            }) as string[];
            comment.attachments.push(...urls);
        }

       
        if(content !== undefined) comment.content = content;

         if(tags?.length){
           const taggedUsers = await this._userRepo.find({
            filter : {_id : {$in : tags}}
           })

        for (const user of taggedUsers) {
                 await notifyUser({
        recipient : user._id,
        sender : req.user._id ,
        senderName : req.user.fName ,
        type : NotificationTypeEnum.tag,
        targetId : comment._id,
        fromModel : NotificationFromEnum.comment,
        message : "tagged you in a comment"
    })  }

         }
        
        await comment.save();

       return {
        data : comment,
        message : "comment updated successfully"
    }
    })

    // ======================================= get all comments ==============================================
    getAllComments = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        let {page = 1  , limit = 3} = req.query as {page : string , limit : string};

        const {data , meta} = await this._commentRepo.paginate({
            page,
            limit,
        })
        
    return {
        data,
        meta} 
    })

    // ======================================= like comment ==============================================
    likeComment = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        const {commentId} = req.params;

        const commentExist = await this._commentRepo.findOne({
            filter : {_id : commentId}
        })

        if(!commentExist) throw new AppError("comment not found" , 404);

        const post = await this._postRepo.findOne({
    filter: { 
        _id: commentExist.postId, $or: postAvaliability(req) 
    }});
    if (!post) throw new AppError("comment not found", 404);
      
       const isLike = commentExist.likes?.some((id)=>id.toString() === req.user._id.toString());
        
        const updateQuery = isLike ? {$pull : {likes : req.user._id}} : {$addToSet : {likes : req.user._id}};

        const comment = await this._commentRepo.findOneAndUpdate({
            filter : {_id : commentId},
            update : updateQuery
        })

           if(!isLike){
             await notifyUser({
                recipient : commentExist.createdBy,
                sender : req.user._id ,
                senderName : req.user.fName ,
                type : NotificationTypeEnum.like,
                targetId : commentExist._id,
                fromModel : NotificationFromEnum.comment,
                message : "liked on your comment"
            })
           }
        

           return {
        data : comment,
        message : isLike ? "dislike" : "like"
    }
    })

        // ======================================= get specific comment ==============================================
    getSpecificComment = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        const {commentId} = req.params;

        const comment = await this._commentRepo.findOne({
            filter : {_id : commentId},
            options : {populate :[{path : "replies"}]}
        })

        if(!comment) throw new AppError("comment not found" , 404);

        const post = await this._postRepo.findOne({
    filter: { 
        _id: comment.postId, $or: postAvaliability(req) 
    }});
    if (!post) throw new AppError("comment not found", 404);
              

    return {
        data : comment
    }
    })


    // ======================================= delete comment ==============================================
    deleteComment = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        const {commentId} = req.params;

const commentExist = await this._commentRepo.findOne({
    filter : {_id : commentId}
})

if(!commentExist) throw new AppError("comment not found" , 404);

const post = await this._postRepo.findOne({
    filter : {_id : commentExist.postId}
});

const isOwner = commentExist.createdBy.equals(req.user._id);
const isPostOwner = post?.createdBy.equals(req.user._id);
if(!isOwner && !isPostOwner) throw new AppError("not authorized to delete this comment" , 403);

const replies = await this._commentRepo.find({filter : {commentId : commentExist._id}});

await this._commentRepo.deleteMany({
    filter : {$or : [{_id : commentExist._id} , {commentId : commentExist._id}]}
});

    const ids = [commentExist._id ,...replies.map( r => r._id)]
    await this._notificaitonRepo.deleteMany({ filter : {target_id : {$in : ids}}});
    
if(post){
    await Promise.allSettled(
        [commentExist , ...replies]
            .filter((c)=> c.attachments.length)
            .map((c)=> this.s3Service.deleteFolder(`users/${c.createdBy}/post/${post.folderId}/comment/${c.folderId}`))
    );


}

return {
    message : "comment deleted"
}
    })


}



    

export default new CommentServices();