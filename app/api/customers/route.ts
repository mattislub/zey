import { NextResponse } from 'next/server';
import { db } from '@/lib/db';


export async function POST(req: Request){
const form = await req.formData();
const name = String(form.get('name')||'');
const email = String(form.get('email')||'');
const phone = String(form.get('phone')||'');
db.prepare('INSERT INTO customers (name,email,phone) VALUES (?,?,?)').run(name,email,phone);
return NextResponse.redirect(new URL('/admin', process.env.BASE_URL));
}