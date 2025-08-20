import { db } from '@/lib/db';
<td>
<form method="post" action={`/api/customers/${c.id}/token`} className="row">
<input name="token" placeholder="Tranzila Token" defaultValue={c.tranzila_token||''} />
<button>שמור</button>
</form>
</td>
</tr>
))}
</tbody>
</table>
</div>


<div className="card">
<h2>💳 חיוב</h2>
<form method="post" action="/api/charge" className="row">
<select name="customer_id" required>
<option value="">בחר לקוח</option>
{customers.map((c:any)=> (
<option key={c.id} value={c.id}>#{c.id} - {c.name}</option>
))}
</select>
<input name="amount" type="number" min={1} step="0.01" placeholder="סכום (ILS)" required />
<input name="description" placeholder="תיאור" />
<button>חייב</button>
</form>


<h3>עסקאות אחרונות</h3>
<table>
<thead><tr><th>#</th><th>לקוח</th><th>סכום</th><th>מטבע</th><th>סטטוס</th><th>txnindex</th><th>זמן</th></tr></thead>
<tbody>
{txns.map((t:any)=> (
<tr key={t.id}>
<td>{t.id}</td>
<td>{t.customer_id}</td>
<td>{t.amount}</td>
<td>{t.currency}</td>
<td>{t.status}</td>
<td>{t.tranzila_txnindex||''}</td>
<td>{t.created_at}</td>
</tr>
))}
</tbody>
</table>
</div>


<div className="card">
<h2>🧾 חשבוניות</h2>
<table>
<thead><tr><th>#</th><th>עסקה</th><th>ספק</th><th>מסמך</th><th>PDF</th><th>נשלח מייל</th><th>זמן</th></tr></thead>
<tbody>
{invoices.map((i:any)=> (
<tr key={i.id}>
<td>{i.id}</td>
<td>{i.transaction_id}</td>
<td>{i.provider}</td>
<td>{i.document_id || '—'}</td>
<td>{i.pdf_path ? (<a href={`${baseUrl}/api/invoices/${i.pdf_path}`} target="_blank">הורדה</a>) : '—'}</td>
<td>{i.email_sent ? '✅' : '—'}</td>
<td>{i.created_at}</td>
</tr>
))}
</tbody>
</table>
</div>
</section>
);
}