import { Router } from "express";
import PS from "./post.service.js";
import { authentication } from "../../common/middleware/authtication.js";
import { Validation } from "../../common/middleware/validation.js";
import * as PV from "./post.validation.js";
import multerCloud from "../../common/middleware/multer.cloud.js";

const postRouter = Router();

// create post
postRouter.post("/create" , authentication, multerCloud({}).array("attachments" , 5)
, Validation(PV.createPostSchema) , PS.createPost)

// update post
postRouter.patch("/update/:postId" , authentication, multerCloud({}).array("attachments" , 5)
, Validation(PV.updatePostSchema) , PS.updatePost)

// get all posts
postRouter.get("/all" , authentication , PS.getAllPosts);

// get specific post
postRouter.get("/:postId" , authentication , Validation(PV.getSpecificPostSchema) 
, PS.getSpecificPost)

// delete post
postRouter.delete("/:postId" , authentication , Validation(PV.deletePostSchema) 
, PS.deletePost);

// like and unlike post
postRouter.patch("/like/:postId" , authentication , Validation(PV.likePostSchema) 
, PS.likePost);


export default postRouter