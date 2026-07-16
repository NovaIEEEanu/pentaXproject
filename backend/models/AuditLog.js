const mongoose = require('mongoose');
const auditLogSchema = new mongoose.Schema({ actorId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}, action:{type:String,required:true}, targetType:{type:String,required:true}, targetId:{type:String,required:true}, details:{type:mongoose.Schema.Types.Mixed,default:{}}, ip:{type:String,default:''}, createdAt:{type:Date,default:Date.now} });
auditLogSchema.index({createdAt:-1});
module.exports=mongoose.models.AuditLog||mongoose.model('AuditLog',auditLogSchema);
