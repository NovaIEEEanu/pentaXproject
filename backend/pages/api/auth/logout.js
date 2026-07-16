const {clearSessionCookie}=require('../../../utils/cookies');const cors=require('../../../middleware/cors');
export default function handler(req,res){if(cors(req,res))return;if(req.method!=='POST')return res.status(405).end();clearSessionCookie(res);return res.status(200).json({success:true,message:'Logged out'})}
