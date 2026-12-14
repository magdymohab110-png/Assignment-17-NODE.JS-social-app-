import { populate } from "dotenv";
import { Model, MongooseBaseQueryOptions, MongooseUpdateQueryOptions, PopulateOptions, ProjectionType, QueryFilter, QueryOptions, Types, UpdateQuery } from "mongoose";


export abstract class DBRepository<T>{
    
    constructor (public readonly _model : Model<T>){} 

    create = async(data : Partial<T>)=>{ 
        const [doc] = await this._model.create([data])
        return doc;
    }

    findOne = async({filter , projection = {} , options = {}}
         : {filter : QueryFilter<T> , projection? :  ProjectionType<T> , options? : QueryOptions<T> }) =>{ 
        return this._model.findOne(filter , projection , options)
    }

    find = async({filter , options = {}} : {filter : QueryFilter<T> , options? : QueryOptions<T> })=>{
        let query = this._model.find(filter);
        if(options?.select) query = query.select(options?.select);
        if(options?.sort) query = query.sort(options?.sort);
        if(options?.skip) query = query.skip(options?.skip);
        if(options?.populate) query = query.populate(options?.populate as PopulateOptions);

        return await query.exec();
    }

    paginate = async({
        page = 1,
        limit = 2,
        populate,
        sort,
        search
    } : {
        page : number | string,
        limit : number | string,
        populate? : any,
        sort? : any,
        search? : QueryFilter<T>
    })=>{
        page = Number(page) || 1;
        limit = Number(limit) || 2;

        if(page < 0) page = 1;
        if(limit < 0) limit = 2;
        const skip = (page - 1) * limit;

        const [data , totalDoc] = await Promise.all([
            this._model.find({...(search ?? {})}).limit(limit).skip(skip).sort(sort).populate(populate),
            this._model.countDocuments({...(search ?? {})})
        ]);

        const totalPages = Math.ceil(totalDoc / limit);
        
        return{
            meta : {
                currentPage : page,
                limit,
                totalDoc,
                totalPages
            },
            data
        }
    }

    findById = async({id , options = {}} : {id : Types.ObjectId | string , options? : QueryOptions<T>}) =>{
        return this._model.findById(id , options);
    }

    findByIdAndUpdate  = async({id , update , options ={}} 
        : {id : Types.ObjectId | string , update : UpdateQuery<T> , options? : QueryOptions<T>}) =>{
            return this._model.findByIdAndUpdate(id , update , {new : true , runValidators : true , ...options});
        }

     findOneAndUpdate  = async({filter , update , options ={}} 
        : {filter : QueryFilter<T> , update : UpdateQuery<T> , options? : QueryOptions<T>}) =>{
            return this._model.findOneAndUpdate(filter , update , {new : true , runValidators : true , ...options});
        }

    deleteMany = async({filter} : { filter : QueryFilter<T> })=>{
        return this._model.deleteMany(filter);
    }

    updateMany = async({filter , update , options}: {filter : QueryFilter<T> , update : UpdateQuery<T> , options? : MongooseUpdateQueryOptions<T>})=>{
        return this._model.updateMany(filter , update , options)
    }

    updateOne = async({filter , update , options} : { filter : QueryFilter<T> , update : UpdateQuery<T> , options? : MongooseUpdateQueryOptions<T> })=>{
        return this._model.updateOne(filter, update, options);
    }


       deleteOne = async({filter , options} : {filter : QueryFilter<T> , options? : MongooseBaseQueryOptions<T>})=>{
        return this._model.deleteOne(filter , options)
    }

    findOneAndDelete  = async({filter  , options ={}} 
        : {filter : QueryFilter<T> , options? : MongooseBaseQueryOptions<T>}) =>{
            return this._model.findOneAndDelete(filter , options);
        }


}