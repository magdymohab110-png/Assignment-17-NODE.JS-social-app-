import { GraphQLObjectType, GraphQLSchema } from "graphql";
import  UserFields from './../user/graphql/user.graphql';

export const graphql_schema = new GraphQLSchema({
  query : new GraphQLObjectType({
      name : "query",
      fields : {
        ...UserFields.query()
    }
  })
})