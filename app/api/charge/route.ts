import { NextResponse } from 'next/server';
import path from 'node:path';
import fs from 'node:fs';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { createSignedPdf } from '@/lib/signing';
import { chargeByToken, createInvoiceDocument, fetchInvoicePdf } from '@/lib/tranzila';


const invoiceDir = path.join(process.cwd(), 'storage', 'invoices');
if (!fs.existsSync(invoiceDir)) fs.mkdirSync(invoiceDir, { recursive: true });


export async function POST(req: Request){
const form = await req.formData();
const customer_id = Number(form.get('customer_id'));
const amount = Number(form.get('amount'));
const currency = 'ILS';
const description = String(form.get('description')||'');


const customer = db.prepare('SELECT * FROM customers WHERE id=?').get(customer_id);
if(!customer) return new NextResponse('Customer not found', { status: 404 });
if(!customer.tranzila_token) return new NextResponse('Missing token', { status: 400 });


// 1) Charge via Tranzila
let charge:any;
try{
charge = await chargeByToken({ token: customer.tranzila_token, amount, currency, description, customer });
}catch(err:any){
db.prepare('INSERT INTO transactions (customer_id,amount,currency,status,details) VALUES (?,?,?,?,?)')
.run(customer_id, amount, currency, 'failed', JSON.stringify({ error: err?.response?.data || err?.message }));
return NextResponse.redirect(new URL('/admin', process.env.BASE_URL));
}


const { status, txn_id, txnindex } = charge;
const info = db.prepare('INSERT INTO transactions (customer_id,amount,currency,status,tranzila_txn_id,tranzila_txnindex,details) VALUES (?,?,?,?,?,?,?)')
.run(customer_id, amount, currency, status, txn_id || null, txnindex || null, JSON.stringify(charge));
const transaction_id = info.lastInsertRowid as number;


// 2) Create invoice PDF (prefer Tranzila signed docs)
let pdfPath: string | null = null;
let provider = 'tranzila';
let document_id: string | null = null;
try{
if((process.env.TRZ_USE_TRANZILA_INVOICES||'true').toLowerCase()==='true'){
const doc = await createInvoiceDocument({ txnindex, customer, amount, currency, description });
document_id = doc?.document_id || doc?.id || null;
const { filename, data } = await fetchInvoicePdf({ document_id, txnindex });
pdfPath = path.join(invoiceDir, filename);
fs.writeFileSync(pdfPath, Buffer.from(data));
} else {
provider = 'local';
const filename = `INV-${transaction_id}.pdf`;
pdfPath = path.join(invoiceDir, filename);
await createSignedPdf({ outPath: pdfPath, invoice: { id: transaction_id, amount, currency, description }, customer });
}
}catch(err){ console.error('Invoice error', err); }


// 3) Email customer
try{
if(pdfPath && customer.email){
await sendEmail({
to: customer.email,
subject: `Invoice for payment #${transaction_id}`,
text: `שלום ${customer.name||''}, מצורפת חשבונית על ${amount} ${currency}.`,
attachments: [ { filename: path.basename(pdfPath), path: pdfPath } ]
});
}
}catch(err){ console.error('Email error', err); }


// 4) Save invoice row
db.prepare('INSERT INTO invoices (transaction_id,provider,document_id,pdf_path,email_sent) VALUES (?,?,?,?,?)')
.run(transaction_id, provider, document_id, pdfPath? path.basename(pdfPath): null, pdfPath && customer.email ? 1 : 0);


return NextResponse.redirect(new URL('/admin', process.env.BASE_URL));
}