import { Types } from "mongoose";
import { NotificationFromEnum, NotificationTypeEnum } from "../enum/notification.enum.js";
import { AppError } from "./globalErrorHandling.js";
import notificationRepository from "../../DB/repositories/notification.repository.js";
import { INotification } from "../../DB/models/notification.model.js";
import RedisService from "../../DB/redis.connection.js"
import notificationService from "../service/notification.service.js";


export const notifyUser = async({recipient , sender , senderName , type , targetId , fromModel , message}:{
recipient : Types.ObjectId,
sender : Types.ObjectId,
senderName : string,
type : NotificationTypeEnum,
targetId : Types.ObjectId,
fromModel : NotificationFromEnum,
message : string
}) =>{
    
    try {

    if(recipient.toString() == sender.toString()) {
        throw new AppError("you cant send notification to yourself" , 400);
    }

    await notificationRepository.create({
        recipient_id : recipient,
        sender_id : sender,
        from_model : fromModel,
        type,
        target_id : targetId
    } as Partial<INotification>);

    const tokens = await RedisService.getFCMs(recipient);
    if(tokens.length){
        await notificationService.sendNotifications({
            tokens,
            data : {
                title : `${senderName} ${message}`,
                body : message
            }
        })
    }


        
    } catch (error) {
        console.log("failed to send notification error : " , error);
        
    }

}