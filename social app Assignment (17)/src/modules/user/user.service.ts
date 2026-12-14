import {Request , Response, NextFunction } from "express";
import successResponse from "../../common/utils/success.response.js";
import userRepository from "../../DB/repositories/user.repository.js";
import { GraphQLError } from "graphql";


class UserService{
    
    private readonly _userRepo = userRepository;

    constructor(){}
    // ================================== rest api  ======================================================================
    
    // ================================== get profile user =================================

    getProfile = successResponse((req : Request , res : Response , next : NextFunction) =>{
        const user = req.user;
        return {data : user};
    })

    // ================================== graphql api  ======================================================================
    
    // ======================================= get all users graphQL ================================================
    getAllusersGraphQL = async()=>{
        return await this._userRepo.find({filter : {}});
    }

    // ======================================= get specific user graphQL ================================================
    getSpecificUserGraphQL = async(args : any)=>{
        const {_id} = args;
        const userExist = await this._userRepo.findById({id : _id});
        if(!userExist) throw new GraphQLError("user not exist");
        return userExist;

    } 
}

export default new UserService();