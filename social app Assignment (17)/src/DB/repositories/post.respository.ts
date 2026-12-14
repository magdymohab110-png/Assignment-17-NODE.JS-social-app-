import { Model } from "mongoose";
import { IPost, postModel } from "../models/post.model.js";
import { DBRepository } from "./db.repository.js";

class PostRepository extends DBRepository<IPost>{

    constructor(public readonly _model : Model<IPost> = postModel){
        super(_model);
    }
}

export default new PostRepository()
