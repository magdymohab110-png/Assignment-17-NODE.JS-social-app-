import { Router } from "express"
import { authentication } from "../../common/middleware/authtication.js";
import US from "./user.service.js"

const userRouter = Router();

// get profile
userRouter.get("/profile" , authentication ,US.getProfile )
export default userRouter;