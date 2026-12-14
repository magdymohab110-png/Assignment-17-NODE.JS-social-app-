import { HashSync } from "../../common/security/hash.js";
import { generate_otp, sendEmail } from "../../common/service/sendEmail.js";
import { eventEmitter } from "../../common/utils/events.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";
import emailTemplate from "../../common/utils/otp-email-template.js";
import { OTP_BLOCK_SENDEMAIL, OTP_EMAIL, SALT_ROUNDS } from "../../config/config.service.js";
import RedisService from "../../DB/redis.connection.js"
import userRepository from "../../DB/repositories/user.repository.js";


export const sendEmailOtp = async({email , isConfirmed , subject , eventOn}
    :{email : string , isConfirmed : boolean , subject : string , eventOn : string}
)=>{
    const emailLowerCase = email.toLowerCase();
        const isBlocked_ttl = await RedisService.ttl(RedisService.otpEmailBlockKey(email));
    if(+isBlocked_ttl! > 0){
        throw new AppError(`y are blocked from system y can try after ${isBlocked_ttl} seconds` , 400);
    }

    const presentOtpTtl = await RedisService.ttl(RedisService.otpEmailKey(email));
    if(+presentOtpTtl! > 0){
        throw new AppError(`y can resend otp after ${presentOtpTtl} seconds` , 400);
    
    }
    
    const maxCount = await RedisService.getValue(RedisService.otpEmailMaxKey(email));
    if(Number(maxCount) >= 3){
        await RedisService.setValue({
            key : RedisService.otpEmailBlockKey(email),
            value : "1" , // we can do any value
            ttl : OTP_BLOCK_SENDEMAIL
        })

        await RedisService.deleteKey(RedisService.otpEmailMaxKey(email));
        
        throw new AppError(`y have exceeded the maximum number of requests` , 400);
    }

    const user = await userRepository.findOne({
        filter : {
            email : emailLowerCase,
            isConfirmed : {$exists : isConfirmed}
        }
    });

    if(!user){
        throw new AppError("user not found or already confirmed" , 400);
    }

    const otp = await generate_otp();
    const otpHash = await HashSync({plainText : otp , SALT_ROUNDS});
    
   

    await RedisService.setValue({
        key : RedisService.otpEmailKey(email),
        value : otpHash,
        ttl : OTP_EMAIL
    })

    await RedisService.incr(RedisService.otpEmailMaxKey(email));

     eventEmitter.emit(eventOn , async()=>{
        await sendEmail({
            to : user.email,
            subject : `${subject} from social app`,
            html : await emailTemplate({
                otp ,
                 userName : `${user.fName} ${user.lName}`,
                appName : "social app" ,
            expiryMinutes : (OTP_EMAIL / 60)})
        })
    })
   
}