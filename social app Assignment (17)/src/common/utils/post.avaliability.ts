import { Request } from "express";
import { AvaliablitiyEnum } from "../enum/post.enum.js";

export const postAvaliability = (req : Request) =>{
    return [
        {availability : AvaliablitiyEnum.public},
        {availability : AvaliablitiyEnum.onlyMe, createdBy : req.user._id},
        {availability : AvaliablitiyEnum.friends , createdBy : {$in : [...(req.user.friends) || [] , req.user._id]}},
        {tags : {$in : [req.user._id]}},
    ]
}