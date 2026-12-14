import { Model } from "mongoose";
import { INotification, notificationModel } from "../models/notification.model.js";
import { DBRepository } from "./db.repository.js";

class NotificationRepository extends DBRepository<INotification>{

    constructor(public readonly _model : Model<INotification> = notificationModel){
        super(_model);
    }
}

export default new NotificationRepository();