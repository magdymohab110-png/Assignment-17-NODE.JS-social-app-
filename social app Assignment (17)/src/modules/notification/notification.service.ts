import { NextFunction, Request, Response } from "express";
import successResponse from "../../common/utils/success.response.js";
import notificationRepository from "../../DB/repositories/notification.repository.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";

class NotificationService{
    private readonly _notificationRepo = notificationRepository;

    constructor(){}

    // ================================== get all notifications =========================
    getAllNotifications = successResponse(async(req : Request , res : Response , next : NextFunction)=>{
        const {page = 1 , limit = 2} = req.query as {page?: string , limit?: string}
        
        const{data , meta} = await this._notificationRepo.paginate({
            page,
            limit,
            search :{recipient_id : req.user._id},
            sort : {created_at : -1},
            populate : [{path : "sender_id" , select : "fName lName profileImage"}]
        })
        
        return {
            data,
            meta
        }
    })

    // ================================== mark as read ===============================
    markAsReadNotification = successResponse(async(req:Request , res:Response,next :NextFunction)=>{
        const {notificationId} = req.params;
        const notification = await this._notificationRepo.findOneAndUpdate({
            filter:{_id : notificationId , recipient_id : req.user._id , is_read : false},
            update :{is_read : true}
        });

    if(!notification) throw new AppError("notification not found or already read" , 404);

    return {
        message : "notification marked as read successfully"
    }
    })

    // ================================== mark as read ===============================
    markAllAsReadNotification = successResponse(async(req:Request , res:Response,next :NextFunction)=>{
        const notifications = await this._notificationRepo.updateMany({
            filter : {recipient_id : req.user._id , is_read : false},
            update : {is_read : true}
            })
            if(!notifications.modifiedCount){
                throw new AppError("y didnot get any notifications or y read them before" , 404);
            }
        return {
        totalNotifications : notifications.modifiedCount,
        message : "all notification marked as read successfully"
    }
        
    })
    
}

export default new NotificationService();