import { NextResponse } from 'next/server';
import path from 'node:path';
import fs from 'node:fs';


export async function GET(_: Request, { params }:{ params:{ file:string } }){
const full = path.join(process.cwd(), 'storage', 'invoices', params.file);
if(!fs.existsSync(full)) return new NextResponse('Not found', { status: 404 });
const stat = fs.statSync(full);
const data = fs.readFileSync(full);
return new NextResponse(data, {
headers: {
'Content-Type': 'application/pdf',
'Content-Length': String(stat.size),
'Content-Disposition': `attachment; filename="${params.file}"`
}
});
}