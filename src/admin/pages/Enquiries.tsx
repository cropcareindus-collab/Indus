import { useEffect, useState } from 'react'
import { listEnquiries, setEnquiryStatus, toCsv, type Rec } from '../store'
import { Btn, Badge, PageHead, Notice, Select, card } from '../ui'

const COLS = ['createdAt', 'status', 'name', 'phone', 'state', 'district', 'interestedProduct', 'productName', 'quantity', 'message']

export default function Enquiries() {
  const [rows, setRows] = useState<Rec[] | null>(null)
  const [err, setErr] = useState('')
  const [filter, setFilter] = useState('new')
  const load = () => listEnquiries().then(setRows).catch(x => setErr((x as Error).message))
  useEffect(() => { load() }, [])
  const list = (rows ?? []).filter(r => !filter || (filter === 'new' ? (r.status ?? 'new') === 'new' : r.status !== 'new'))
  const download = () => {
    const data = (rows ?? []).map(r => ({ ...r, name: r.name || r.fullName || r.customerName }))
    const blob = new Blob(['﻿' + toCsv(data, COLS)], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `indus-enquiries-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  return (
    <>
      <PageHead title="Enquiries" sub={rows ? `${rows.filter(r => (r.status ?? 'new') === 'new').length} new · ${rows.length} total` : 'Loading…'}
        actions={<Btn variant="ghost" onClick={download} disabled={!rows?.length} data-testid="csv">Download CSV</Btn>} />
      {err && <Notice kind="err">{err}</Notice>}
      <Select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Show" className="mb-5 max-w-xs">
        <option value="new">New</option><option value="handled">Handled</option><option value="">All</option>
      </Select>
      <ul className="grid gap-3">
        {list.map(e => (
          <li key={e.id} className={`${card} p-4 md:p-5`} data-testid={`enq-${e.id}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-[17px] font-extrabold">{e.name || e.fullName || e.customerName} <a href={`tel:${String(e.phone).replace(/[^\d+]/g, '')}`} className="ml-1 font-sans text-[15px] font-semibold text-leaf-700 hover:underline">{e.phone}</a></p>
                <p className="text-[13.5px] text-ink/60">{[e.interestedProduct || e.productName, e.district, e.state].filter(Boolean).join(' · ')}{e.createdAt ? ` · ${new Date(e.createdAt).toLocaleString('en-IN')}` : ''}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={(e.status ?? 'new') === 'new' ? 'gold' : 'green'}>{e.status ?? 'new'}</Badge>
                {(e.status ?? 'new') === 'new'
                  ? <Btn variant="ghost" data-testid={`handle-${e.id}`} onClick={async () => { try { await setEnquiryStatus(e.id, 'handled'); await load() } catch (x) { setErr((x as Error).message) } }}>Mark handled</Btn>
                  : <Btn variant="ghost" onClick={async () => { try { await setEnquiryStatus(e.id, 'new'); await load() } catch (x) { setErr((x as Error).message) } }}>Mark new</Btn>}
              </div>
            </div>
            {e.message && <p className="mt-3 whitespace-pre-line text-[14.5px] text-ink/80">{e.message}</p>}
          </li>
        ))}
        {rows && !list.length && <li className="text-ink/60">No enquiries here.</li>}
      </ul>
    </>
  )
}
