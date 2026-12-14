import { App, cert, initializeApp } from "firebase-admin";
import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

class NotificationService{
    private  client : App
    constructor(){
        this.client = initializeApp({
            credential: cert(
                JSON.parse(readFileSync(resolve("src/config/social-app-c5ed0-firebase-adminsdk-fbsvc-7cffac498a.json") , "utf-8"))
            )})

    }

   async sendNotification({token , data} :{token : string , data : {title : string , body : string}}){
        return await getMessaging(this.client).send({
            token,
            data
        })
    }

     async sendNotifications({tokens , data} :{tokens: string[] , data : {title : string , body : string}}){
        return await getMessaging(this.client).sendEachForMulticast({
            tokens,
            data
        })
    }
}

export default new NotificationService();