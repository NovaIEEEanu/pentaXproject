const AuditLog=require('../models/AuditLog');
module.exports=async function audit(req,actorId,action,targetType,targetId,details={}){return AuditLog.create({actorId,action,targetType,targetId:String(targetId),details,ip:req.headers['x-forwarded-for']?.split(',')[0]?.trim()||req.socket?.remoteAddress||''})}
