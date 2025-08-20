import nodemailer from 'nodemailer';


const transporter = nodemailer.createTransport({
host: process.env.SMTP_HOST,
port: Number(process.env.SMTP_PORT || 587),
secure: (process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});


export async function sendEmail({ to, subject, text, html, attachments }:{
to:string; subject:string; text?:string; html?:string; attachments?: any[];
}){
if(!process.env.SMTP_HOST){
console.warn('SMTP not configured');
return;
}
await transporter.sendMail({ from: process.env.SMTP_FROM || 'billing@example.com', to, subject, text, html, attachments });
}