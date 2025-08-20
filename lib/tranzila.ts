import axios from 'axios';


const api = axios.create({
baseURL: process.env.TRZ_API_BASE,
timeout: 20000,
headers: {
Authorization: `Bearer ${process.env.TRZ_ACCESS_TOKEN}`,
'Content-Type': 'application/json'
}
});


const billing = axios.create({
baseURL: process.env.TRZ_BILLING_BASE,
timeout: 20000,
headers: {
Authorization: `Bearer ${process.env.TRZ_ACCESS_TOKEN}`,
'Content-Type': 'application/json'
},
responseType: 'json'
});


export async function chargeByToken({ token, amount, currency='ILS', description, customer }:{
token: string; amount: number; currency?: string; description?: string; customer?: any
}){
const payload = {
amount: Math.round(amount * 100),
currency,
token,
supplier: process.env.TRZ_SUPPLIER,
description: description || `Charge for ${customer?.name || 'customer'}`
};
// NOTE: החלף את הנתיב לפי מסמכי טרנזילה שלך
const { data } = await api.post('/transactions/create', payload);
return { status: data?.status ?? 'unknown', txnindex: data?.txnindex, txn_id: data?.id, raw: data };
}


export async function createInvoiceDocument({ txnindex, customer, amount, currency='ILS', description='' }:{
txnindex?: string; customer:any; amount:number; currency?:string; description?:string;
}){
const payload = {
supplier: process.env.TRZ_SUPPLIER,
type: 'invoice',
customer: { name: customer?.name, email: customer?.email, phone: customer?.phone },
items: [ { description: description || 'Service', price: amount, quantity: 1, currency } ],
txnindex,
send_email: false
};
const { data } = await billing.post('/documents_db/create_document', payload);
return data; // צפה ל-{ document_id: '...' }
}


export async function fetchInvoicePdf({ document_id, txnindex }:{ document_id?: string; txnindex?: string }){
const { data } = await billing.post('/documents_db/get_document_pdf', { document_id, txnindex }, { responseType: 'arraybuffer' });
const filename = `INV-${document_id || txnindex}.pdf`;
return { filename, data };
}