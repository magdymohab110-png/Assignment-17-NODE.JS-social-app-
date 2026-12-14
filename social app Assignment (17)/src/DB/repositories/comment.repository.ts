import { Model } from "mongoose";
import { commentModel, IComment } from "../models/comment.model.js";
import { DBRepository } from "./db.repository.js";

class CommentRepository extends DBRepository<IComment>{

    constructor(public readonly _model : Model<IComment> = commentModel){
        super(_model)
    }
}

export default new CommentRepository();