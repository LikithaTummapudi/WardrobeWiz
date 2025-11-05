
import React, { useMemo, useRef, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function TabButton({active, onClick, children}){
  return <button className={active?'btn primary':'btn'} onClick={onClick}>{children}</button>
}

function uid(){ return Math.random().toString(36).slice(2,9) }
function bmi(h,w){ const m=h/100; return +(w/(m*m)).toFixed(1) }
function inferBodyType(m){
  if(!m) return null
  const whr = m.waist / m.hips, shr = m.shoulders / m.hips, cwr = m.chest / m.waist
  if (whr < 0.75 && cwr > 1.2) return 'Hourglass'
  if (whr < 0.8 && m.hips > m.shoulders) return 'Pear'
  if (shr > 1.15 && m.shoulders > m.hips + 5) return 'Inverted Triangle'
  if (Math.abs(m.shoulders - m.hips) < 5 && Math.abs(m.chest - m.hips) < 5) return 'Rectangle'
  if (whr >= 0.95) return 'Oval'
  return 'Athletic'
}

function Landing(){
  return (
    <div className="grid two" style={{alignItems:'center'}}>
      <div>
        <span className="badge">India‑first Fashion Tech</span>
        <h1>WardrobeWiz — Your AI stylist for modern & traditional Indian fashion</h1>
        <p className="small">Organize wardrobe, get body‑type‑aware outfit ideas, discover authentic fabrics & tailors, try looks virtually, and track your style — all in one private, secure experience.</p>
      </div>
      <div className="card">
        <div className="ct">
          <img src="/hero.jpg" alt="hero" className="hero" />
          <div className="small" style={{marginTop:8}}>Replace <code>public/hero.jpg</code> with your own image.</div>
        </div>
      </div>
    </div>
  )
}

function Measurements({ value, onSaved }){
  const [m,setM] = useState(value || { height:170, weight:65, chest:92, waist:78, hips:96, shoulders:100, fitPref:'Regular', gender:'Male' })
  const save = async () => {
    await fetch(API+'/api/measurements',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(m) })
    onSaved(m)
  }
  const autoFromPhoto = () => {
    const h=168+Math.floor(Math.random()*10), w=60+Math.floor(Math.random()*15)
    const chest=Math.round(w*1.35), waist=Math.round(w*1.2), hips=Math.round(w*1.4), shoulders=Math.round(chest*1.05)
    setM({ ...m, height:h, weight:w, chest, waist, hips, shoulders })
  }
  return (
    <div className="card">
      <div className="hd">Measurements</div>
      <div className="ct grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>
        {['height','weight','chest','waist','hips','shoulders'].map(k=>(
          <div key={k}><div className="small" style={{marginBottom:6}}>{k.toUpperCase()} {k==='height'?'(cm)':k==='weight'?'(kg)':'(cm)'} </div>
            <input className="input" type="number" value={m[k]} onChange={e=>setM({...m, [k]: Number(e.target.value)})}/>
          </div>
        ))}
        <div><div className="small">Fit Preference</div>
          <select className="select" value={m.fitPref} onChange={e=>setM({...m, fitPref:e.target.value})}>
            {['Slim','Regular','Relaxed'].map(x=><option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <div><div className="small">Gender</div>
          <select className="select" value={m.gender} onChange={e=>setM({...m, gender:e.target.value})}>
            {['Female','Male','Other'].map(x=><option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <div style={{gridColumn:'1 / -1', display:'flex', gap:8, alignItems:'center'}}>
          <button className="btn" onClick={autoFromPhoto}>Auto-extract (demo)</button>
          <button className="btn primary" onClick={save}>Save Measurements</button>
          <span className="badge">BMI: {bmi(m.height, m.weight)}</span>
        </div>
      </div>
    </div>
  )
}

function BodyType({ m }){
  const type = useMemo(()=>inferBodyType(m),[m])
  return (
    <div className="grid two">
      <div className="card">
        <div className="hd">Detected Body Type</div>
        <div className="ct">
          {type ? <>
            <div style={{fontSize:20, fontWeight:700}}>{type}</div>
            <ul className="small">
              {type==='Hourglass' && <li>Define the waist; wrap styles and high-rise bottoms.</li>}
              {type==='Pear' && <li>Balance proportions with A-line silhouettes and statement tops.</li>}
              {type==='Inverted Triangle' && <li>Soften shoulders with V-necks and straight-cut bottoms.</li>}
              {type==='Rectangle' && <li>Create curves with belts and layered textures.</li>}
              {type==='Oval' && <li>Streamline with vertical lines and open layers.</li>}
              {type==='Athletic' && <li>Use tailored fits and color-blocking for definition.</li>}
            </ul>
          </> : <div className="small">Save your measurements to infer a body type.</div>}
        </div>
      </div>
      <div className="card">
        <div className="hd">Occasion Styling</div>
        <div className="ct small">
          <div className="badge">Casual</div> <div className="badge">Office</div> <div className="badge">Wedding</div> <div className="badge">Festive</div>
          <div style={{marginTop:8}}>Weddings: {m?.gender==='Female'?'Silk saree with structured blouse':'Bandhgala with tapered trousers'}.</div>
          <div>Office: Tailored layers; neutral palette + one accent accessory.</div>
          <div>Festive: Handloom weaves (Kanchipuram, Banarasi).</div>
        </div>
      </div>
    </div>
  )
}

function Wardrobe({ items, setItems }){
  const fileRef = useRef(null)
  const onFiles = e => {
    const files = e.target.files
    if(!files) return
    Array.from(files).forEach(file => {
      const reader = new FileReader()
      reader.onload = () => {
        setItems(prev => [...prev, { id: uid(), imgUrl: String(reader.result), category: 'Top' }])
      }
      reader.readAsDataURL(file)
    })
  }
  return (
    <div className="card">
      <div className="hd">Digital Wardrobe</div>
      <div className="ct">
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles}/>
          <button className="btn" onClick={()=>fileRef.current.click()}>Upload Items</button>
          <span className="badge">{items.length} items</span>
        </div>
        <div className="grid" style={{gridTemplateColumns:'repeat(4,minmax(0,1fr))', marginTop:16}}>
          {items.map(it => (
            <div key={it.id} className="card">
              <div className="ct">
                <img src={it.imgUrl} style={{width:'100%', height:180, objectFit:'cover', borderRadius:12}}/>
                <select className="select" value={it.category} onChange={e=>setItems(items.map(x=> x.id===it.id? {...x, category:e.target.value}: x))} style={{marginTop:8}}>
                  {['Top','Bottom','Dress','Ethnic','Footwear','Accessory'].map(x=><option key={x} value={x}>{x}</option>)}
                </select>
                <button className="btn" style={{marginTop:8}} onClick={()=>setItems(items.filter(x=>x.id!==it.id))}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Suggestions({ items, m }){
  const [occasion,setOccasion] = useState('Office')
  const combos = useMemo(()=>{
    const tops=items.filter(i=>i.category==='Top'), bottoms=items.filter(i=>i.category==='Bottom'), solos=items.filter(i=>['Dress','Ethnic'].includes(i.category))
    const res=[]; const take=arr=>arr[Math.floor(Math.random()*arr.length)]
    for(let i=0;i<4;i++){
      if(solos.length && Math.random()<0.4){ const s=take(solos); res.push({ id:uid(), images:[s.imgUrl], reason:`${occasion}: one-piece look`}) }
      else if(tops.length && bottoms.length){ const t=take(tops), b=take(bottoms); res.push({ id:uid(), images:[t.imgUrl,b.imgUrl], reason:`${occasion}: balanced silhouette for ${inferBodyType(m)||'you'}`}) }
    }
    return res
  },[items,m,occasion])
  return (
    <div className="card">
      <div className="hd">Personalized Suggestions</div>
      <div className="ct">
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <div className="small">Occasion</div>
          <select className="select" value={occasion} onChange={e=>setOccasion(e.target.value)}>
            {['Casual','Office','Wedding','Festive','Party','College'].map(x=><option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        {combos.length ? (
          <div className="grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))', marginTop:16}}>
            {combos.map(c=>(
              <div key={c.id} className="card"><div className="ct">
                <div style={{display:'flex', gap:8}}>{c.images.map((src,i)=>(<img key={i} src={src} style={{width:'50%', height:160, objectFit:'cover', borderRadius:12}}/>))}</div>
                <div className="small" style={{marginTop:6}}>{c.reason}</div>
              </div></div>
            ))}
          </div>
        ) : <div className="small" style={{marginTop:8}}>Upload a few tops & bottoms (or ethnic/dress) to see suggestions.</div>}
      </div>
    </div>
  )
}

function TryOn({ items }){
  const [selected,setSelected]=useState(items[0]||null)
  const [is3D,setIs3D]=useState(true)
  return (
    <div className="grid two">
      <div className="card"><div className="hd">Virtual Try‑On {is3D?'(3D placeholder)':'(2D mannequin)'}</div>
        <div className="ct">
          <button className="btn" onClick={()=>setIs3D(!is3D)}>Toggle 2D/3D</button>
          {is3D ? (
            <div style={{width:'100%', aspectRatio:'3/4', borderRadius:16, background:'linear-gradient(135deg,#eef,#dde)', display:'flex',alignItems:'center',justifyContent:'center', position:'relative'}}>
              <div style={{width:96, height:96, borderRadius:999, background:'#fff8', animation:'spin 6s linear infinite'}}/>
              <div style={{position:'absolute', bottom:8, right:8}} className="small">Replace with a GLTF avatar later</div>
            </div>
          ) : (
            <div style={{width:'100%', aspectRatio:'3/4', borderRadius:16, background:'#eee', display:'flex',alignItems:'center',justifyContent:'center'}}>
              <svg viewBox="0 0 300 400" style={{width:'100%', height:'100%'}}>
                <defs><linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f0d0c0"/><stop offset="100%" stopColor="#e7bfa8"/></linearGradient></defs>
                <g><circle cx="150" cy="60" r="35" fill="url(#skin)"/><path d="M105,110 C120,100 180,100 195,110 L210,200 C210,250 90,250 90,200 Z" fill="#eaeaea"/><rect x="110" y="200" width="30" height="130" fill="#d9d9d9"/><rect x="160" y="200" width="30" height="130" fill="#d0d0d0"/></g>
              </svg>
            </div>
          )}
          <div className="small" style={{marginTop:6}}>Select an item on the right to preview.</div>
        </div>
      </div>
      <div className="card"><div className="hd">Choose an item</div>
        <div className="ct">
          {items.length ? (
            <div className="grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>
              {items.map(it=>(
                <button key={it.id} onClick={()=>setSelected(it)} className="btn" style={{padding:0, border:'1px solid #eee'}}>
                  <img src={it.imgUrl} style={{width:'100%', height:96, objectFit:'cover', borderRadius:10}}/>
                </button>
              ))}
            </div>
          ) : <div className="small">Upload wardrobe items first.</div>}
        </div>
      </div>
    </div>
  )
}

function Diary({ entries, setEntries }){
  const [date,setDate]=useState(new Date().toISOString().slice(0,10))
  const [note,setNote]=useState('')
  const add = async () => {
    const e = { dateISO: date, outfitNote: note }
    await fetch(API+'/api/diary',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(e) })
    setEntries([e, ...entries])
    setNote('')
  }
  return (
    <div className="grid two">
      <div className="card"><div className="hd">Add to Style Diary</div>
        <div className="ct grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
          <div><div className="small">Date</div><input type="date" className="input" value={date} onChange={e=>setDate(e.target.value)}/></div>
          <div style={{gridColumn:'1 / -1'}}><div className="small">Outfit Notes</div><textarea className="textarea" value={note} onChange={e=>setNote(e.target.value)} placeholder="Sangeet night: mint kurta + white churidar + tan juttis"/></div>
          <div style={{gridColumn:'1 / -1'}}><button className="btn primary" onClick={add}>Save Entry</button></div>
        </div>
      </div>
      <div className="card"><div className="hd">Your Timeline</div>
        <div className="ct">
          {entries.length ? (
            <div className="grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
              {entries.map((d,idx)=>(
                <div key={idx} className="card"><div className="ct">
                  <div style={{fontWeight:600}}>{d.dateISO}</div>
                  <div className="small">{d.outfitNote}</div>
                </div></div>
              ))}
            </div>
          ) : <div className="small">No entries yet. Add your first look!</div>}
        </div>
      </div>
    </div>
  )
}

function Brand({ products, setProducts }){
  const [name,setName]=useState(''); const [price,setPrice]=useState(1999); const [category,setCategory]=useState('Ethnic'); const [link,setLink]=useState('')
  const add = async () => {
    const p = { id: uid(), name, price, link, category, impressions: 1000+Math.floor(Math.random()*2000), clicks: Math.floor(Math.random()*500), tryOns: Math.floor(Math.random()*250), conversions: Math.floor(Math.random()*80) }
    await fetch(API+'/api/products',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(p) })
    setProducts([...products, p]); setName(''); setPrice(1999); setCategory('Ethnic'); setLink('')
  }
  const totals = products.reduce((a,p)=>({impressions:a.impressions+p.impressions,clicks:a.clicks+p.clicks,tryOns:a.tryOns+p.tryOns,conversions:a.conversions+p.conversions}),{impressions:0,clicks:0,tryOns:0,conversions:0})
  return (
    <div className="grid two">
      <div className="card"><div className="hd">Product Catalog</div>
        <div className="ct grid" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
          <div><div className="small">Product Name</div><input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Banarasi Silk Saree"/></div>
          <div><div className="small">Price (₹)</div><input className="input" type="number" value={price} onChange={e=>setPrice(Number(e.target.value))}/></div>
          <div><div className="small">Category</div><select className="select" value={category} onChange={e=>setCategory(e.target.value)}>{['Ethnic','Dress','Top','Bottom','Footwear','Accessory'].map(x=><option key={x} value={x}>{x}</option>)}</select></div>
          <div><div className="small">Product Link</div><input className="input" value={link} onChange={e=>setLink(e.target.value)} placeholder="https://..."/></div>
          <div style={{gridColumn:'1 / -1'}}><button className="btn primary" onClick={add}>Add Product</button></div>
          <div className="grid" style={{gridTemplateColumns:'repeat(3,minmax(0,1fr))', gridColumn:'1 / -1', gap:12}}>
            {products.map(p=>(
              <div key={p.id} className="card"><div className="ct">
                <div style={{fontWeight:600}}>{p.name}</div>
                <div className="small">{p.category} • ₹{p.price}</div>
                <div className="small" style={{marginTop:6}}>Impr: {p.impressions} • Clicks: {p.clicks}<br/>Try‑ons: {p.tryOns} • Conv: {p.conversions}</div>
              </div></div>
            ))}
          </div>
        </div>
      </div>
      <div className="card"><div className="hd">Overview Analytics</div>
        <div className="ct small">
          <div style={{display:'flex', justifyContent:'space-between'}}><span>Total Impressions</span><span style={{fontWeight:600}}>{totals.impressions.toLocaleString()}</span></div>
          <div style={{display:'flex', justifyContent:'space-between'}}><span>Total Clicks</span><span style={{fontWeight:600}}>{totals.clicks.toLocaleString()}</span></div>
          <div style={{display:'flex', justifyContent:'space-between'}}><span>Virtual Try‑Ons</span><span style={{fontWeight:600}}>{totals.tryOns.toLocaleString()}</span></div>
          <div style={{display:'flex', justifyContent:'space-between'}}><span>Conversions</span><span style={{fontWeight:600}}>{totals.conversions.toLocaleString()}</span></div>
        </div>
      </div>
    </div>
  )
}

export default function App(){
  const [tab,setTab]=useState('home')
  const [m,setM]=useState(null)
  const [wardrobe,setWardrobe]=useState([])
  const [entries,setEntries]=useState([])
  const [products,setProducts]=useState([])

  return (
    <div>
      <div className="nav">
        <div className="tabs">
          {['home','measure','body','wardrobe','suggest','tryon','diary','brand','settings'].map(t=>(
            <TabButton key={t} active={tab===t} onClick={()=>setTab(t)}>{t.toUpperCase()}</TabButton>
          ))}
        </div>
      </div>

      <div className="container grid" style={{gap:24}}>
        {tab==='home' && <Landing/>}
        {tab==='measure' && <Measurements value={m} onSaved={(mm)=>{ setM(mm); setTab('body') }} />}
        {tab==='body' && <BodyType m={m} />}
        {tab==='wardrobe' && <Wardrobe items={wardrobe} setItems={setWardrobe} />}
        {tab==='suggest' && <Suggestions items={wardrobe} m={m} />}
        {tab==='tryon' && <TryOn items={wardrobe} />}
        {tab==='diary' && <Diary entries={entries} setEntries={setEntries} />}
        {tab==='brand' && <Brand products={products} setProducts={setProducts} />}
        {tab==='settings' && <div className="card"><div className="hd">Settings</div><div className="ct small">Hero image path: <code>/public/hero.jpg</code><br/>API URL: <code>VITE_API_URL</code> (default http://localhost:3001).</div></div>}
        <div className="small" style={{textAlign:'center', padding:16}}>© {new Date().getFullYear()} WardrobeWiz • Prototype • Made for Indian fashion lovers 🇮🇳</div>
      </div>
    </div>
  )
}
