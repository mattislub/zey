import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { parseBasicAuth, checkAdmin } from './lib/auth';


const PROTECTED = [
'/admin',
'/api/charge',
'/api/customers',
'/api/invoices',
];


export function middleware(req: NextRequest){
const { pathname } = req.nextUrl;
const isProtected = PROTECTED.some(p => pathname === p || pathname.startsWith(p + '/'));
if(!isProtected) return NextResponse.next();


const auth = parseBasicAuth(req.headers.get('authorization') || undefined);
if(!auth || !checkAdmin(auth.user, auth.pass)){
return new NextResponse('Auth required', {
status: 401,
headers: { 'WWW-Authenticate': 'Basic realm="Admin"' }
});
}
return NextResponse.next();
}


export const config = { matcher: ['/admin/:path*','/api/:path*'] };