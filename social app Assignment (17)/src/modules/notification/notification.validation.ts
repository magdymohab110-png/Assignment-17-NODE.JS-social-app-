import z from "zod";
import { generalRules } from "../../common/utils/generalRules.js";

// =============================== mark As Read Notification Schema ====================
export const markAsReadNotificationSchema = {
    params : z.object({
        notificationId : generalRules.id
    })
}