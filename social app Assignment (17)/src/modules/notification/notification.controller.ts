import { Router } from "express";
import { authentication } from "../../common/middleware/authtication.js";
import notificationService from "./notification.service.js";
import { Validation } from "../../common/middleware/validation.js";
import { markAsReadNotificationSchema } from "./notification.validation.js";

const notificationRouter = Router();

// get all notification
notificationRouter.get("/all" , authentication , notificationService.getAllNotifications);

//mark as read notification
notificationRouter.patch("/read/:notificationId" , authentication , Validation(markAsReadNotificationSchema) , notificationService.markAsReadNotification);

//mark all as read notification
notificationRouter.patch("/read-all" , authentication , notificationService.markAllAsReadNotification)

export default notificationRouter