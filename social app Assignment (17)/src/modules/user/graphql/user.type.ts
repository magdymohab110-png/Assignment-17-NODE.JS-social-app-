import { GraphQLEnumType, GraphQLInt, GraphQLObjectType, GraphQLString } from "graphql";
import { GenderEnum, RoleEnum } from "../../../common/enum/user.enum.js";

// ================================== user role ===================================================
export const userRole = new GraphQLEnumType({
    name : "role",
    values : {
        user : {value : RoleEnum.user},
        admin : {value : RoleEnum.admin}
    }
})

// ================================== user gender ===================================================
export const userGender = new GraphQLEnumType({
    name : "gender",
    values : {
        male : { value : GenderEnum.male },
        female : {value : GenderEnum.female }
    }
})

// ================================ user type ================================================================
export const userType = new GraphQLObjectType({
    name :"userFields",
    fields : {
        _id : {type : GraphQLString},
       fName : {type : GraphQLString},
       lName : {type : GraphQLString},
       email : {type : GraphQLString},
       password : {type : GraphQLString},
       age : {type : GraphQLInt},
       phone:{type : GraphQLString},
       profileImage :{type : GraphQLString},
       role : {type : userRole},
    gender : {type : userGender}
    }
})