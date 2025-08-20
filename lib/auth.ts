export function parseBasicAuth(authHeader?: string){
if(!authHeader || !authHeader.startsWith('Basic ')) return null;
const b64 = authHeader.slice(6);
const decoded = Buffer.from(b64, 'base64').toString('utf8');
const idx = decoded.indexOf(':');
if(idx === -1) return null;
return { user: decoded.slice(0, idx), pass: decoded.slice(idx+1) };
}


export function checkAdmin(u?: string, p?: string){
return u === process.env.ADMIN_USER && p === process.env.ADMIN_PASS;
}