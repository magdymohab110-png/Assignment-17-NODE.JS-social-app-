import { GraphQLNonNull, GraphQLString } from "graphql";
import { authorization } from "../../../common/middleware/authorization.js";

// ================================= get specific user args ==================================================
export const getSpecificUserArgs = {
    authorization:{type : new GraphQLNonNull(GraphQLString)},
    _id : {type : new GraphQLNonNull(GraphQLString)}
}

// ================================= get profile args ==================================================
export const getProfileArgs ={
    authorization :{type : new GraphQLNonNull(GraphQLString)}
}