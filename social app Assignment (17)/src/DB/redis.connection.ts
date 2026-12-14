import type { RedisClientType } from "@redis/client";
import { createClient } from "redis";
import { REDIS_URI } from "../config/config.service.js";
import { Types } from "mongoose";


 class RedisService {
    private readonly redis_client : RedisClientType 
    constructor (){
    
    this.redis_client = createClient({
  url: REDIS_URI 
                });
        this.handleEvent()
    }

    handleEvent(){
        this.redis_client.on("error" , (error)=>{
            console.log(`Redis error : ${error.message}`);
            
        })
    }

    async connect(){
    await this.redis_client.connect();
    console.log("Redis connected successfully");
    }

    // otp

    private checkEmail(email : string){
        return email.trim().toLocaleLowerCase();
    }
    otpEmailKey(email : string){
        return `otp::${this.checkEmail(email)}`; 
    }

    otpEmailBlockKey(email : string){
        return `otp::block::${this.checkEmail(email)}`;
    }

    otpEmailMaxKey(email : string){
        return `otp::max::${this.checkEmail(email)}`;
    }
    // redis method for keys

    // setValue
     setValue = async({key, value , ttl} : {key : string , value : string , ttl : number} ) =>{
    try {
        
         value = typeof value == "string" ? value : JSON.stringify(value);

        ttl ? 
        this.redis_client.set(key , value , {EX : ttl}) :
        this.redis_client.set(key , value)

    } catch (error) {
        console.log(error , "\nsetValue redis error");
        
    }
}


// get value redis

 getValue = async(key : string) =>{
    try {

        try {
            return JSON.parse(await this.redis_client.get(key) as string)
        } catch (error) {
            return await this.redis_client.get(key);
        }
    } catch (error) {
        console.log(error , "\ngetValue redis error");
        
    }
}

// update value redis

 update = async({key, value , ttl} : {key : string , value : string , ttl : number}) =>{
    try {
        if(!await this.redis_client.exists(key)) return 0;
        this.redis_client.set(key,value , {EX : ttl})
    } catch (error) {
        console.log(error , "\nupdate redis error");
        
    }
}

// ttl redis

 ttl = async(key : string) =>{

    try {
        return await this.redis_client.ttl(key);
    } catch (error) {
        console.log(error , "\nttl redis error");
        
    }
}

// we see if key exists

 exists = async(key : string) =>{
    try {
        return await this.redis_client.exists(key);
    } catch (error) {
        console.log(error , "\nexists redis error");
        
    }
}

// expire

 expire = async({key, ttl} : {key : string , ttl : number}) =>{
try {
        if(!key.length) return 0;
    return await this.redis_client.expire(key , ttl);

} catch (error) {
    console.log(error , "\nexists redis error");
    
}
}

// delete key
 deleteKey = async(key : string)=>{
    try {
    
        return await this.redis_client.del(key);
    } catch (error) {
        console.log(error , "\ndeletKey redis error");
        
    }
}

// get all keys
 keys = async(key : string)=>{
    try {
        
        return await this.redis_client.keys(`${key}*`)
    } catch (error) {
        console.log(error , "\nkey redis error");
        
    }
}

// incr 
 incr = async(key : string)=>{
    try {
        return await this.redis_client.incr(key);
    } catch (error) {
        console.log(error , "\nincr redis error");
        
    }
}

// ======================================= notification ==============================================
 fcmKey(userId : Types.ObjectId) {
    return `user:FCM:${userId}`;
}
 async addFCM({userId, FCMToken} : {userId : Types.ObjectId , FCMToken : string}) {
    return await this.redis_client.sAdd(this.fcmKey(userId), FCMToken);
}

 async removeFCM({userId, FCMToken} : {userId : Types.ObjectId , FCMToken : string}) {
    return await this.redis_client.sRem(this.fcmKey(userId), FCMToken);
}

 async getFCMs(userId : Types.ObjectId) {
    return await this.redis_client.sMembers(this.fcmKey(userId));
}

 async hasFCMs(userId : Types.ObjectId) {
    return await this.redis_client.sCard(this.fcmKey(userId));
}

 async removeFCMUser(userId : Types.ObjectId) {
    return await this.redis_client.del(this.fcmKey(userId));
}
}


export default new RedisService();