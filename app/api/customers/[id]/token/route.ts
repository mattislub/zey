import { NextResponse } from 'next/server';
import { db } from '@/lib/db';


export async function POST(req: Request, { params }:{ params:{ id:string } }){
const form = await req.formData();
const token = String(form.get('token')||'');
db.prepare('UPDATE customers SET tranzila_token=? WHERE id=?').run(token, Number(params.id));
return NextResponse.redirect(new URL('/admin', process.env.BASE_URL));
}