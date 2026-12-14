import { Router } from "express";
import PS from "./comment.service.js";
import { authentication } from "../../common/middleware/authtication.js";
import multerCloud from "../../common/middleware/multer.cloud.js";
import { Validation } from "../../common/middleware/validation.js";
import * as CV from "./comment.validation.js";


const commentRouter = Router();


// create comment
commentRouter.post("/create" , authentication  , multerCloud({}).array("attachments" , 5)
, Validation(CV.createCommentSchema), PS.createComment)

//create replay comment
commentRouter.post("/:commentId/replay" , authentication  , multerCloud({}).array("attachments" , 5)
, Validation(CV.createReplayCommentSchema), PS.createReplayComment);

// update comment
commentRouter.patch("/update/:commentId" , authentication  , multerCloud({}).array("attachments" , 5)
, Validation(CV.updateCommentSchema), PS.updateComment);

// like comment
commentRouter.patch("/like/:commentId" , authentication , Validation(CV.likeCommentSchema) , PS.likeComment)

// get all comments
commentRouter.get("/all" , authentication , PS.getAllComments);

// get specifc comment
commentRouter.get("/:commentId" , authentication , Validation(CV.getSpecifcCommentSchema) , PS.getSpecificComment);

// delete comment
commentRouter.delete("/:commentId" , authentication , Validation(CV.deleteCommentSchema) , PS.deleteComment)

export default commentRouter;