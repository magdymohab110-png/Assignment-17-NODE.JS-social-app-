import { Router } from "express";
import AS from "./auth.service.js"
import { Validation } from "../../common/middleware/validation.js";
import * as AV from "./auth.validation.js";
import multerCloud from "../../common/middleware/multer.cloud.js";
import { StoreEnum } from "../../common/enum/multer.enum.js";
import { authentication } from "../../common/middleware/authtication.js";
const authRouter = Router();

// sign up
authRouter.post("/signup", Validation(AV.signUpSchema), AS.signUp);

// confirm email
authRouter.patch("/confirm-email" , Validation(AV.confirmEmailSchema) , AS.confirmEmail);

// sign in
authRouter.post("/signin" , Validation(AV.signInSchema) , AS.signin)

// resend otp
authRouter.patch("/resend-otp" , Validation(AV.reSendOtpSchema) , AS.resendOtp)
// test
authRouter.post("/test", AS.test);

// upload one file
authRouter.post("/upload", multerCloud({}).single("attachment"), AS.upload);

// upload one lagre file
authRouter.post("/upload/large", multerCloud({store_type : StoreEnum.disk}).single("attachment"), AS.uploadLargeFile);

// upload files
authRouter.post("/upload/files", multerCloud({store_type : StoreEnum.disk}).array("attachments"), AS.uploadFiles);

// create Pre Signed url
authRouter.post("/create-pre-signed-url" ,authentication, multerCloud({store_type : StoreEnum.disk}).single("attachment") , AS.createPreSignedForUrl);

export default authRouter;