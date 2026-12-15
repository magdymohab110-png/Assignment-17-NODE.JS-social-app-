import { Router } from "express"
import { authentication } from "../../common/middleware/authtication.js";
import US from "./user.service.js"
import { authorization } from "../../common/middleware/authorization.js";
import { RoleEnum } from "../../common/enum/user.enum.js";

const userRouter = Router();

// get profile
userRouter.get("/profile" , authentication ,authorization(Object.values(RoleEnum) as never[]),US.getProfile )
export default userRouter;