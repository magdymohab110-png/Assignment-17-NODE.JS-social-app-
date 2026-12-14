import { Model, ProjectionType, QueryFilter, QueryOptions, Types } from "mongoose";
import { IUser, userModel } from "../models/user.model.js";
import { DBRepository } from "./db.repository.js";

 class UserRepository extends DBRepository<IUser>{

    constructor(public readonly _model : Model<IUser> = userModel){
        super(_model);
    }

     createUser = async(data : Partial<IUser>)=>{
        return this._model.create([data]);
    } 

     findOneUser = async({filter , projection = {} , options = {}}
             : {filter : QueryFilter<IUser> , projection :  ProjectionType<IUser> , options : QueryOptions<IUser> }) =>{
            return this._model.findOne(filter , projection , options)
        }
        
        findByIdUser = async({id , options = {}} : {id : Types.ObjectId | string , options? : QueryOptions<IUser>}) =>{
        return this._model.findById(id , options);
    }
}

export default new UserRepository();
