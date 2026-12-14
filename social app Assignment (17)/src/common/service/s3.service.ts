import {  DeleteObjectCommand, DeleteObjectsCommand, GetObjectCommand, ListObjectsCommand, ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { AWS_ACCESS_KEY, AWS_ACCESS_SECRET_KEY, AWS_BUCKET_NAME, AWS_REGION } from "../../config/config.service.js"
import { randomUUID } from "node:crypto"
import { StoreEnum } from "../enum/multer.enum.js"
import { createReadStream } from "node:fs"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { Upload } from "@aws-sdk/lib-storage"
import { promise } from "zod"
import { AppError } from "../utils/globalErrorHandling.js"

export class S3Service {
    private readonly client : S3Client
    constructor(){
        this.client = new S3Client({
            region : AWS_REGION,
            credentials:{
                accessKeyId : AWS_ACCESS_KEY,
                secretAccessKey : AWS_ACCESS_SECRET_KEY
            }
        })
    }

    // ================================= upload one file  ===========================================
    async uploadFile({
        ACL = ObjectCannedACL.private,
        path = "general",
        file,
        store_type = StoreEnum.memory
    }:{
        ACL? : ObjectCannedACL,
        path? : string,
        file : Express.Multer.File,
        store_type? : StoreEnum
    }){
        const command = new PutObjectCommand({
            Bucket : AWS_BUCKET_NAME,
            ACL,
            Key : `social_media_app/${path}/${randomUUID()}__${file.originalname}`,
            Body : store_type === StoreEnum.memory ? file.buffer : createReadStream(file.path),
            ContentType : file.mimetype
        })

        await this.client.send(command);
        return command.input.Key;
    }

    // ================================= upload one large file  ===========================================

        async uploadLargeFile({
        ACL = ObjectCannedACL.private,
        path = "general",
        file,
        store_type = StoreEnum.disk
    }:{
        ACL? : ObjectCannedACL,
        path? : string,
        file : Express.Multer.File,
        store_type? : StoreEnum
    }){
        const command = new Upload({
            client : this.client,
            params : {
                Bucket: AWS_BUCKET_NAME,
                ACL,
                Key : `social_media_app/${path}/${randomUUID()}__${file.originalname}`,
                Body : store_type === StoreEnum.memory ? file.buffer : createReadStream(file.path), // need file itself
            ContentType : file.mimetype
            }
        })

        const result = await command.done();
        return result.Key;
    }

      // ================================= upload files  ===========================================
    async uploadFiles({
        ACL = ObjectCannedACL.private,
        path = "genral",
        store_type = StoreEnum.memory,
        files,
        isLarge = false
    } : {
        ACL? : ObjectCannedACL,
        path? : string,
        store_type? : StoreEnum,
        files : Express.Multer.File[],
        isLarge? : boolean
    }){
        let keys;
        if(isLarge){
            keys = await Promise.all(files.map((file)=>{
                return this.uploadFile({file , ACL , path , store_type});
            }))
        }
        else{
            keys = await Promise.all(files.map((file)=>{
                return this.uploadLargeFile({file , ACL , path , store_type});
            }))
        }

        return keys;
    }

//    ===================== get upload file  ===========================================

async getUploadFile(Key : string){
    const command = new GetObjectCommand({
        Key,
        Bucket : AWS_BUCKET_NAME
    });
    return await this.client.send(command);
}

    // ================================= create PreSigned Url  ===========================================
async createPreSignedUrl({
    path,
    fileName,
    ContentType,
    expiresIn = 60

} : {
    path : string,
    fileName : string,
    ContentType : string,
    expiresIn? : number 
}){    
    const Key = `social_media_app/${path}/${randomUUID()}__/${fileName}`
    const command = new PutObjectCommand({
        Key,
        Bucket :AWS_BUCKET_NAME,
        ContentType
    })

    const url = await getSignedUrl(this.client , command , {expiresIn});
     return {Key , url}
    
}

    // ================================= get PreSigned Url  ===========================================
async getPreSignedUrl({
    Key,
    expiresIn = 60,
    download
} : {
    Key : string,
    expiresIn? : number,
    download : string | undefined
}){
    const command = new GetObjectCommand({
        Key,
        Bucket : AWS_BUCKET_NAME,
        ResponseContentDisposition : download ? `attachment; filename="${download}"` : undefined
    })

    const url = await getSignedUrl(this.client , command , {expiresIn});
    return url;
}

    // ================================= get upload files  ===========================================
  async getUploadFiles(folderName : string){
        const command = new ListObjectsCommand({
            Prefix: `social_media_app/${folderName}`, 
            Bucket : AWS_BUCKET_NAME
        });
        return await this.client.send(command);
    }

    // =================================== delete uploaded file ======================================
      async deleteUploadFile(Key : string){
        const command = new DeleteObjectCommand({
            Key, 
            Bucket : AWS_BUCKET_NAME
        });
        return await this.client.send(command);
    }

        // =================================== delete uploaded file ======================================
      async deleteUploadFiles(Keys : string[]){
        const mappedKeys = Keys.map((k)=>{
            return { Key : k}
        })
        const command = new DeleteObjectsCommand({
            Delete : {
                Objects : mappedKeys
            },
            Bucket : AWS_BUCKET_NAME
        });
        return await this.client.send(command);
    }
        // =================================== delete folder ======================================
        async deleteFolder(folderName : string){
            const {Contents} = await this.getUploadFiles(folderName);
            if(Contents == undefined || Contents.length === 0){
                throw new AppError("folder not exist" , 400)
            }
            const mappedData = Contents?.map((k)=>{
                return k.Key;
            })

            return await this.deleteUploadFiles(mappedData as string[]);
        }

}


  