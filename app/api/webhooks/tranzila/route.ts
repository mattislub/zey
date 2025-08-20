import { NextResponse } from 'next/server';
import { db } from '@/lib/db';


export async function POST(req: Request){
const event = await req.json();
// TODO: verify signature with TRZ_WEBHOOK_SECRET if provided
if(event?.txnindex && event?.status){
db.prepare('UPDATE transactions SET status=?, details=? WHERE tranzila_txnindex=?')
.run(String(event.status), JSON.stringify(event), String(event.txnindex));
}
return NextResponse.json({ ok: true });
}