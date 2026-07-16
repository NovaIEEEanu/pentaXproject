const nodemailer=require('nodemailer');
async function sendMail({to,subject,text}){if(!process.env.SMTP_HOST){console.log(`[Penta mail preview] ${subject} -> ${to}: ${text}`);return {preview:true}}const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==='true',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});return transporter.sendMail({from:process.env.MAIL_FROM||'Penta <no-reply@novax.com>',to,subject,text})}
module.exports={sendMail};
