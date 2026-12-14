import mongoose, { HydratedDocument, Types } from "mongoose";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum/user.enum.js";
import { HashSync } from "../../common/security/hash.js";
import { SALT_ROUNDS } from "../../config/config.service.js";
import { sendEmail } from "../../common/service/sendEmail.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";

export interface IUser {
    fName : string,
    lName : string,
    email : string,
    password : string,
    phone? : string,
    role? :RoleEnum ,
    gender? : GenderEnum,
    age? : number, 
    provider : ProviderEnum,
    isConfirmed : boolean,
    profileImage : string,
    isDeleted? : boolean,
    friends? : Types.ObjectId[]
}

const userSchema = new mongoose.Schema<IUser>({

    fName : {type : String , trim : true , required : true , minLength : 3 , maxLength : 20 },
    lName : {type : String , trim : true , required : true , minLength : 3 , maxLength : 20 },
    email : {type : String , trim : true , lowercase : true , unique : true , required : true },
    password : {type : String , trim : true , required : true},
    gender : {type : String , enum : [GenderEnum.male , GenderEnum.female] , default : GenderEnum.male},
    role : {type : String , enum : [RoleEnum.user , RoleEnum.admin] , default : RoleEnum.user},
    age : {type : Number  , min : 18 , max : 60},
    profileImage : String,
    phone : String,
    provider : {
        type : String,
        enum : Object.keys(ProviderEnum),
        default: ProviderEnum.system
    },
    isConfirmed : Boolean,
    isDeleted : Boolean,
    friends : [{type : Types.ObjectId , ref : "User"}]

},{
    strict : true,
    strictQuery : true,
    timestamps : true
})

// model type 
userSchema.pre("insertMany" , async function (docs){
    console.log("======== pre insertMany hook ==========");
    console.log(this);
    console.log(docs);
for (const doc of docs) {
    
    doc.password = await HashSync({plainText : doc.password , SALT_ROUNDS : SALT_ROUNDS});
}

})

export const userModel = mongoose.models.User || mongoose.model<IUser>("User" , userSchema);

