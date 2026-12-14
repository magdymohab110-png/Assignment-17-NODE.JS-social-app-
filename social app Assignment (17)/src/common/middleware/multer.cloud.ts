import { MulterEnum, StoreEnum  } from "../enum/multer.enum.js";
import multer, { Multer } from "multer"
import type { Request } from "express";
import { randomUUID } from "node:crypto";

import { AppError } from "../utils/globalErrorHandling.js";
import { tmpdir } from "node:os";


export const multerCloud = ({
customTypes = MulterEnum.image,
store_type = StoreEnum.memory
} : { customTypes? : string[] , store_type? : StoreEnum}) =>{

    const storage = store_type == StoreEnum.memory ? multer.memoryStorage() :
    multer.diskStorage({
      destination: (req, file, cb) => cb(null, tmpdir()),
        filename : (req , file , cb)=>{
            cb(null , Date.now() + "-"+ Math.random()+ "-" + file.originalname)
        }
    })

    function fileFilter(req : Request , file : Express.Multer.File , cb : multer.FileFilterCallback){
        if(customTypes?.includes(file.mimetype)){
            cb(null , true)
        } else{
            cb(new AppError("invalid file" , 400));
        }
    }

    const upload = multer({storage , fileFilter});
    return upload
}

export default multerCloud