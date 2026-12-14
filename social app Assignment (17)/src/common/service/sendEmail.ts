import nodemailer from "nodemailer";
import { EMAIL, PASSWORD } from "../../config/config.service.js";
import { randomInt } from "node:crypto";

export const sendEmail = async({to , subject ,html} : {to : string , subject : string , html : string})=>{

    const transporter = nodemailer.createTransport({

  service : "gmail",
  auth: {
    user: EMAIL,
    pass: PASSWORD,
  },
});

const info = await transporter.sendMail({
    from: `"social app" <${EMAIL}>`, // sender address
    to, 
    subject,

    html: html || "<h1>Hello world?</h1>",
})

console.log({messageId : info.messageId});

 return info.accepted.length > 0 ? true : false;
}

export const generate_otp = async()=>{
    return randomInt(100000 , 1000000).toString();
}
