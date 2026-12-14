import{hashSync , compareSync} from "bcrypt"
import { SALT_ROUNDS as rounds } from "../../config/config.service.js";

export const HashSync = ({plainText , SALT_ROUNDS = rounds} : {plainText : string , SALT_ROUNDS? : number } )=>{
    return hashSync(plainText , SALT_ROUNDS );
};

export const CompareSync = async({plainText , Encrypted} : {plainText : string , Encrypted : string} )=>{
    return compareSync(plainText , Encrypted);
}