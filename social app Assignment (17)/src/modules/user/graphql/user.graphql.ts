import { GraphQLList } from "graphql"
import { authorization_gql } from "../../../common/middleware/authorization.js"
import userService from "../user.service.js"
import { getProfileArgs, getSpecificUserArgs } from "./user.args.js"
import { userType } from "./user.type.js"
import { authentication_gql } from "../../../common/middleware/authtication.js"
import { RoleEnum } from "../../../common/enum/user.enum.js"
import { Validation_gql } from "../../../common/middleware/validation.js"
import { getProfileSchema_gql, getUserSchema_gql } from "../user.validation.js"

class UserFields {
    constructor(){}
    query = ()=>{
        return {
            // get profile user
            getProfile : {
                type : userType,
                args : getProfileArgs,
                resolve : async(parent : any , args : any)=>{
                    await Validation_gql(getProfileSchema_gql , args);
                    const result = await authentication_gql(args.authorization) as any;
                    return result.user
                }
            },
            // get all users
            getUsers :{
                type : new GraphQLList(userType),
                resolve : async(parent : any , args:any)=>{
                    return await userService.getAllusersGraphQL();
                }
            },
            getSpecificUser : {
                type : userType,
                args : getSpecificUserArgs,
                resolve : async(parent : any , args : any)=>{
                    
                    await Validation_gql(getUserSchema_gql , args);

                    const result = await authentication_gql(args.authorization) as any;
                    authorization_gql(result.user.role , [RoleEnum.admin]);
                    return await userService.getSpecificUserGraphQL(args);

                }
            }
        }
    }
}

export default new UserFields();
