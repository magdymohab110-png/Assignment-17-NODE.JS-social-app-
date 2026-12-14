import { NextFunction, Request, Response } from "express";
import { S3Service } from "../../common/service/s3.service.js";
import successResponse from "../../common/utils/success.response.js";
import userRepository from "../../DB/repositories/user.repository.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";
import RedisService from "../../DB/redis.connection.js"
import { Types } from "mongoose";
import { randomUUID } from "node:crypto";
import postRespository from "../../DB/repositories/post.respository.js";
import { IPost } from "../../DB/models/post.model.js";
import notificationService from "../../common/service/notification.service.js";
import { postAvaliability } from "../../common/utils/post.avaliability.js";
import commentRepository from "../../DB/repositories/comment.repository.js";
import { notifyUser } from "../../common/utils/notify.js";
import { NotificationFromEnum, NotificationTypeEnum } from "../../common/enum/notification.enum.js";
import notificationRepository from "../../DB/repositories/notification.repository.js";
class PostService{
    private readonly _userRepo = userRepository;
    private readonly s3Service = new S3Service();
    private readonly _postRepo = postRespository;
    private readonly _commentRepo = commentRepository;
    private readonly _notificaitonRepo = notificationRepository;

    constructor(){}

   // ============================================ create post ===============================================

    createPost = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        const {availability  , content ,allowComment , tags} = req.body;
        
        const mentions : Types.ObjectId[] = [];
        if(tags?.length){
            const users = await this._userRepo.find({
                filter : {_id : {$in : tags}}
            });

            if(users.length !== tags.length) throw new AppError("some of tags id not exist" , 400);
            for (const user of users) {
                if(req.user._id.toString() == user._id) throw new AppError("you cant tag yourself" , 400);
            
                mentions.push(user._id);
            }
        }

        const folderId = randomUUID();

        let keys : string[] = [];

        if(req?.files?.length){
            keys = await this.s3Service.uploadFiles({
            path : `users/${req.user._id}/post/${folderId}`,
            files : req.files as Express.Multer.File[]
            }) as string[];
        }

        const post = await this._postRepo.create({
            content,
            attachments : keys,
            folderId,
            allowComment,
            availability,
            createdBy : req.user._id,
            tags : mentions

        } as Partial<IPost>)

        if(!post){
        await this.s3Service.deleteUploadFiles(keys);
        throw new AppError("fail to create post" , 400);    
    }

               if(tags?.length){
           const taggedUsers = await this._userRepo.find({
            filter : {_id : {$in : tags}}
           })

        for (const user of taggedUsers) {
                 await notifyUser({
        recipient : user._id,
        sender : req.user._id ,
        senderName : req.user.fName,
        type : NotificationTypeEnum.tag,
        targetId : post._id ,
        fromModel : NotificationFromEnum.post,
        message : "tagged you in a post"
    })  }
    
         }

        return {
            data : post,
            statusCode : 201
        }
    })

   // ============================================ update post ===============================================
    updatePost = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        const {availability  , content , allowComment , tags ,removeTags , removeFiles} = req.body;
        const {postId} = req.params;

        const post = await this._postRepo.findOne({
            filter :{ _id : postId ,
                createdBy : req.user._id
            }
        })

        if(!post){
        throw new AppError("post not found or notAuthorized" , 400);    
    }

    if(removeFiles?.length){
        const validFiles = removeFiles.filter((file : string)=>{
            return !post.attachments.includes(file);
        })

        if(validFiles.length) throw new AppError("some of files y want delete not exist" , 400);
        await this.s3Service.deleteUploadFiles(removeFiles);

        post.attachments = post.attachments.filter((key : string)=>{
            return !removeFiles.includes(key);
        })
    }

    const updatedTags = new Set(post.tags?.map(id => id.toString()));
    removeTags?.forEach((element : string)=>{
        updatedTags.delete(element);
    })


        if(tags?.length){
            const users = await this._userRepo.find({
                filter : {_id : {$in : tags}}
            });

            if(users.length !== tags.length) throw new AppError("some of tags id not exist" , 400);
            for (const user of users) {
                if(req.user._id.toString() == user._id) throw new AppError("you cant tag yourself" , 400);
                updatedTags.add(user._id.toString());
            }
        }

        post.tags = [...updatedTags].map((id)=> Types.ObjectId.createFromHexString(id));

        if(req?.files?.length){
           let urls = await this.s3Service.uploadFiles({
            path : `users/${req.user._id}/post/${post.folderId}`,
            files : req.files as Express.Multer.File[]
            }) as string[];
            post.attachments.push(...urls);
        }

        if(availability !== undefined) post.availability = availability;
        if(content !== undefined) post.content = content;
        if(allowComment !== undefined) post.allowComment = allowComment;

        
        
         await post.save();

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
        targetId : post._id,
        fromModel : NotificationFromEnum.post,
        message : "tagged you in a post"
    })  }

         }
       return {
        data : post,
        message : "post updated sucessfully"
    }
    })

   // ============================================ get all posts ===============================================
    getAllPosts = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        let {page = 1  , limit = 2} = req.query as {page : string , limit : string};

        const {data , meta} = await this._postRepo.paginate({
            page,
            limit,
            search :{
                $or : [...postAvaliability(req)]
            },
            populate : [
                {
                    path : "comments",
                    match : {commentId : {$exists : false}},
                    populate : [{path : "replies"}]
                }
            ]
        })
        
    return {
        data,
        meta
       } 
    })

     // ============================================ get specific post ===============================================

   getSpecificPost = successResponse(async(req : Request , res : Response , next:NextFunction)=>{
    const {postId} = req.params;

    const post = await this._postRepo.findOne({
        filter : { _id : postId,
            $or : [...postAvaliability(req)]
        }
    })

    if(!post) throw new AppError("post not found or not authorized" , 404);
    
    return {
        data : post
    }
   })

// ===================================== delete post ======================================
   deletePost = successResponse(async(req : Request , res : Response , next : NextFunction)=>{

    const {postId} = req.params;
    const post = await this._postRepo.findOneAndDelete({
        filter : {_id : postId , createdBy : req.user._id}
    })

    if(!post) throw new AppError("post not found or not authorized" , 404);
    const comments = await this._commentRepo.find({filter: {postId: post._id}});
    const commentIds = comments.map(c => c._id);

    await this._notificaitonRepo.deleteMany({filter : {target_id : {$in : [post._id , ...commentIds]}}})
    await this._commentRepo.deleteMany({filter : {postId : post._id}});
    return {message : "post deleted successfully"};

   })

// ===================================== like post ======================================
   likePost = successResponse(async(req : Request , res : Response , next : NextFunction)=>{

    const {postId} = req.params;

    const postExist = await this._postRepo.findOne({
        filter : { _id : postId , 
            $or:[...postAvaliability(req)]
        }
    });

    if( !postExist ) throw new AppError("post not found or not authorized" , 404);

    const isLike = postExist.likes?.some((id)=> id.toString() == req.user._id.toString());
    
    const updateQuery = isLike ? {$pull : {likes : req.user._id}} : { $addToSet: { likes : req.user._id}};
    
    const post = await this._postRepo.findOneAndUpdate({
        filter : { _id : postId , 
            $or:[...postAvaliability(req)]
        },
        update : updateQuery
    })

   if(!isLike){
     await notifyUser({
        recipient : postExist.createdBy,
        sender : req.user._id ,
        senderName : req.user.fName ,
        type : NotificationTypeEnum.like,
        targetId : postExist._id,
        fromModel : NotificationFromEnum.post,
        message : "liked your post"
    })
   }

    return {
        data : post,
        message : isLike ? "dislike" : "like"
    }

  
})

}

export default new PostService()
