import fs from 'node:fs';
import PDFDocument from 'pdfkit';
import { SignPdf, plainAddPlaceholder } from 'node-signpdf';


export async function createSignedPdf({ outPath, invoice, customer }:{ outPath:string; invoice:any; customer:any }){
const tmpUnsigned = outPath + '.unsigned.pdf';
await new Promise<void>((resolve)=>{
const doc = new PDFDocument({ size: 'A4', margin: 50 });
const stream = fs.createWriteStream(tmpUnsigned);
doc.pipe(stream);
doc.fontSize(18).text('Invoice', { underline: true });
doc.moveDown();
doc.fontSize(12).text(`Invoice ID: ${invoice.id}`);
doc.text(`Customer: ${customer?.name || ''}`);
doc.text(`Email: ${customer?.email || ''}`);
doc.text(`Phone: ${customer?.phone || ''}`);
doc.text(`Amount: ${invoice.amount} ${invoice.currency}`);
if (invoice.description) doc.text(`Description: ${invoice.description}`);
doc.moveDown().text(`Date: ${new Date().toISOString()}`);
doc.end();
stream.on('finish', ()=> resolve());
});


const p12Path = process.env.PDF_SIGN_P12_PATH;
const p12Pass = process.env.PDF_SIGN_P12_PASS || '';
if (!p12Path || !fs.existsSync(p12Path)) {
fs.renameSync(tmpUnsigned, outPath);
return;
}
const unsigned = fs.readFileSync(tmpUnsigned);
const placeholder = plainAddPlaceholder({ pdfBuffer: unsigned, reason: 'Invoice approval', contactInfo: 'billing@example.com', location: 'IL' });
const signer = new SignPdf();
const p12 = fs.readFileSync(p12Path);
const signed = signer.sign(placeholder, p12, { passphrase: p12Pass });
fs.writeFileSync(outPath, signed);
fs.unlinkSync(tmpUnsigned);
}