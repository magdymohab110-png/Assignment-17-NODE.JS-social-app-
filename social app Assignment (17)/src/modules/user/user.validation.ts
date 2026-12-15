import z from "zod";
import { generalRules } from "../../common/utils/generalRules.js";

// =================================================== gql ===============================================

// ============================================= get profile Schema ================================================
export const getProfileSchema_gql = z.strictObject({
    authorization : z.string()
})

// ============================================= get Users Schema ================================================
export const getUserSchema_gql = z.strictObject({
    authorization : z.string(),
    _id : generalRules.id
})