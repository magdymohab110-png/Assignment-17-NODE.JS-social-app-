import mongoose, { Types } from "mongoose";
import { S3Service } from "../../common/service/s3.service.js";


export interface IComment{
    content : string,
    postId : Types.ObjectId
    createdBy : Types.ObjectId,
    commentId : Types.ObjectId,
    folderId : string,
    attachments : string[],
    tags?: Types.ObjectId[],
    likes? : Types.ObjectId[]
}

const commentSchema = new mongoose.Schema<IComment>({
    content : {type : String , trim : true , minLength : 1 , required : function(){return !this.attachments?.length}},
    postId : {type : Types.ObjectId , ref : "Post" , required : true},
    createdBy : {type : Types.ObjectId , ref : "User" , required : true},
    commentId : {type : Types.ObjectId , ref : "Comment"},
    folderId : {type : String , trim : true , required : true},
    attachments : [{type : String}],
    tags : [{type : Types.ObjectId , ref : "User"}],
    likes : [{type : Types.ObjectId , ref : "User"}]

} , {
    strict : true,
    strictQuery : true,
    timestamps : true,
    toJSON : {virtuals : true},
    toObject : {virtuals : true}
})


commentSchema.virtual("replies" , {
    ref : "Comment",
    localField : "_id",
    foreignField : "commentId"
})




export const commentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment" , commentSchema)