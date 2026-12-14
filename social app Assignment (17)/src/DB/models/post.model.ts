import mongoose, { HydratedDocument, Types } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum/user.enum.js";
import { HashSync } from "../../common/security/hash.js";
import { SALT_ROUNDS } from "../../config/config.service.js";
import { sendEmail } from "../../common/service/sendEmail.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";
import { AllowCommentEnum, AvaliablitiyEnum } from "../../common/enum/post.enum.js";
import { S3Service } from "../../common/service/s3.service.js";

export interface IPost {
    content : string,
    attachments : string[],
    folderId : string,
    createdBy : Types.ObjectId,

    likes : Types.ObjectId[],
    tags : Types.ObjectId[], 
    
    allowComment? : AllowCommentEnum,
    availability? : AvaliablitiyEnum
}

const postSchema = new mongoose.Schema<IPost>({

    content : {type : String , trim : true , required : function(){return !this.attachments.length} },
    attachments :[String],
    folderId : {type : String , trim : true, required : true },
    createdBy : {type : Types.ObjectId , ref : "User", required : true},

    likes : [{type : Types.ObjectId , ref : "User"}],
    tags : [{type : Types.ObjectId , ref : "User"}],
    
    allowComment : {type : String , enum : AllowCommentEnum , default : AllowCommentEnum.allow},
    availability : {type : String , enum : AvaliablitiyEnum , default : AvaliablitiyEnum.public}

},{
    strict : true,
    strictQuery : true,
    timestamps : true,
    toJSON : {virtuals : true},
    toObject : {virtuals : true},
})

postSchema.post("findOneAndDelete", async (doc) => {
    if (!doc?.attachments?.length) return;
    try {
        await new S3Service().deleteFolder(`users/${doc.createdBy}/post/${doc.folderId}`);
    } catch (err) {
        console.log("failed to delete post folder:", err);
    }
});

postSchema.virtual("comments" , {
    ref : "Comment",
    localField : "_id",
    foreignField: "postId"
});


export const postModel = mongoose.models.Post || mongoose.model<IPost>("Post" , postSchema);

