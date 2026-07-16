const COOKIE_NAME='novax_session';
function serializeSession(token,maxAge=7*86400){const secure=process.env.COOKIE_SECURE==='true';return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure?'; Secure':''}`}
function setSessionCookie(res,token){res.setHeader('Set-Cookie',serializeSession(token))}
function clearSessionCookie(res){res.setHeader('Set-Cookie',serializeSession('',0))}
function readCookie(req,name=COOKIE_NAME){const cookies=String(req.headers.cookie||'').split(';').map(v=>v.trim().split('='));const found=cookies.find(([key])=>key===name);return found?decodeURIComponent(found.slice(1).join('=')):''}
module.exports={setSessionCookie,clearSessionCookie,readCookie};
