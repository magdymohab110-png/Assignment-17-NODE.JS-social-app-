import {config} from "dotenv"
import {resolve} from  "node:path"


const NODE_ENV = process.env.NODE_ENV!;

const envPath = {
    "development" : ".env.development",
    "production" : ".env.production"
}
config({path : resolve(envPath[NODE_ENV as keyof typeof envPath]) as string});

export const PORT = +process.env.PORT!
export const ALLOW_ORIGINS = process.env.ALLOW_ORIGINS?.split(",")!

export const DB_URI = process.env.DB_URI!
export const REDIS_URI = process.env.REDIS_URI!
export const DB_URI_ONLINE = process.env.DB_URI_ONLINE!


export const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!
export const IV_LENGTH = +process.env.IV_LENGTH!

export const SALT_ROUNDS = +process.env.SALT_ROUNDS!

export const EMAIL = process.env.EMAIL!;
export const PASSWORD = process.env.PASSWORD!;

export const OTP_EMAIL = +process.env.OTP_EMAIL!;

export const OTP_BLOCK_SENDEMAIL = +process.env.OTP_BLOCK_SENDEMAIL!;

export const ACCESS_TOKEN_SIGNTURE = process.env.ACCESS_TOKEN_SIGNTURE!;
export const ACCESS_TOKEN_EXP = +process.env.ACCESS_TOKEN_EXP!;
export const REFRESH_TOKEN_SIGNTURE = process.env.REFRESH_TOKEN_SIGNTURE!;
export const REFRESH_TOKEN_EXP = +process.env.REFRESH_TOKEN_EXP!;

//AWS for upload files

export const AWS_ACCESS_KEY = process.env.AWS_ACCESS_KEY!;
export const AWS_ACCESS_SECRET_KEY = process.env.AWS_ACCESS_SECRET_KEY!;
export const AWS_REGION = process.env.AWS_REGION!;
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME!;