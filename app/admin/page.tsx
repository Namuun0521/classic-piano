"use client";
import { useState, useEffect } from "react";
import type { Order } from "../page";

const ADMIN_PASSWORD = "namuun2105!";
const LS_KEY = "cp_orders";

function loadOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch { return []; }
}
function saveOrders(orders: Order[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_KEY, JSON.stringify(orders));
}

type FilterType = "all" | "print" | "ebook" | "mn" | "en";

export default function AdminPage() {
  const [authed, setAuthed]     = useState(false);
  const [pw, setPw]             = useState("");
  const [pwErr, setPwErr]       = useState(false);
  const [orders, setOrders]     = useState<Order[]>([]);
  const [filter, setFilter]     = useState<FilterType>("all");
  const [search, setSearch]     = useState("");
  const [selected, setSelected] = useState<string|null>(null);

  useEffect(() => {
    if (authed) setOrders(loadOrders());
  }, [authed]);

  const handleLogin = () => {
    if (pw === ADMIN_PASSWORD) { setAuthed(true); setPwErr(false); }
    else { setPwErr(true); setPw(""); }
  };

  const deleteOrder = (id: string) => {
    const updated = orders.filter(o => o.id !== id);
    setOrders(updated);
    saveOrders(updated);
    if (selected === id) setSelected(null);
  };

  const filtered = orders
    .filter(o => {
      if (filter === "print") return o.format === "print";
      if (filter === "ebook") return o.format === "ebook";
      if (filter === "mn")    return o.lang === "mn";
      if (filter === "en")    return o.lang === "en";
      return true;
    })
    .filter(o => {
      if (!search) return true;
      const s = search.toLowerCase();
      return o.name.toLowerCase().includes(s) || o.phone.includes(s) || o.id.toLowerCase().includes(s) || o.address.toLowerCase().includes(s);
    });

  const stats = {
    total:   orders.length,
    print:   orders.filter(o=>o.format==="print").length,
    ebook:   orders.filter(o=>o.format==="ebook").length,
    revenue: orders.reduce((s,o)=> s + (o.format==="print" ? 149900 : 79900), 0),
  };

  const selectedOrder = orders.find(o => o.id === selected);

  if (!authed) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;700&display=swap');
          *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
          body{font-family:'DM Sans',sans-serif;background:#0e0c07;min-height:100vh;display:flex;align-items:center;justify-content:center;}
          .login-wrap{width:100%;max-width:360px;padding:0 20px;}
          .login-card{background:linear-gradient(160deg,#f8f2e6,#eddfc8);border-radius:24px;padding:36px 28px;box-shadow:0 16px 48px rgba(0,0,0,.6);}
          .login-icon{font-size:48px;text-align:center;display:block;margin-bottom:16px;}
          .login-title{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:700;color:#150f02;text-align:center;margin-bottom:6px;}
          .login-sub{font-size:12px;color:#8b6914;text-align:center;margin-bottom:24px;}
          .field{display:flex;flex-direction:column;gap:5px;margin-bottom:14px;}
          .field label{font-size:11px;font-weight:700;color:#5c4520;text-transform:uppercase;letter-spacing:.5px;}
          .field input{background:#fff;border:2px solid rgba(155,122,26,.2);border-radius:12px;padding:13px 15px;font-size:15px;font-family:'DM Sans',sans-serif;color:#1c1208;outline:none;width:100%;transition:border-color .2s;}
          .field input:focus{border-color:#c9a84c;}.field input.err{border-color:#c84030;background:#fff5f4;}
          .err-msg{font-size:11px;color:#c84030;}
          .btn{width:100%;background:linear-gradient(135deg,#c9a84c,#8b6914);color:#150f02;border:none;border-radius:12px;padding:14px;font-size:15px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;transition:opacity .2s;}
          .btn:hover{opacity:.9;}
        `}</style>
        <div className="login-wrap">
          <div className="login-card">
            <span className="login-icon">🔐</span>
            <h1 className="login-title">Admin хуудас</h1>
            <p className="login-sub">Classic Piano Book</p>
            <div className="field">
              <label>Нууц үг</label>
              <input className={pwErr?"err":""} type="password" placeholder="Нууц үгээ оруулна уу"
                value={pw} onChange={e=>{ setPw(e.target.value); setPwErr(false); }}
                onKeyDown={e=>e.key==="Enter"&&handleLogin()} autoFocus />
              {pwErr && <span className="err-msg">Нууц үг буруу байна</span>}
            </div>
            <button className="btn" onClick={handleLogin}>Нэвтрэх →</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'DM Sans',sans-serif;background:#0e0c07;min-height:100vh;color:#f0e8d8;}
        .admin{max-width:900px;margin:0 auto;padding:24px 16px 60px;}

        /* header */
        .admin-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;}
        .admin-title{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:700;color:#c9a84c;}
        .admin-title span{font-size:14px;font-weight:400;color:#8b7040;margin-left:8px;font-family:'DM Sans',sans-serif;}
        .logout-btn{background:rgba(201,168,76,.12);border:1px solid rgba(201,168,76,.25);color:#c9a84c;border-radius:10px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background .15s;}
        .logout-btn:hover{background:rgba(201,168,76,.2);}

        /* stats */
        .stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:24px;}
        @media(min-width:600px){.stats{grid-template-columns:repeat(4,1fr);}}
        .stat-card{background:linear-gradient(135deg,rgba(201,168,76,.1),rgba(155,122,26,.05));border:1px solid rgba(201,168,76,.2);border-radius:16px;padding:16px;}
        .stat-value{font-size:28px;font-weight:700;color:#c9a84c;font-family:'Cormorant Garamond',serif;}
        .stat-label{font-size:11px;color:#8b7040;text-transform:uppercase;letter-spacing:.5px;margin-top:3px;}
        .stat-card.revenue .stat-value{font-size:20px;}

        /* toolbar */
        .toolbar{display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;align-items:center;}
        .search-input{flex:1;min-width:180px;background:rgba(255,255,255,.06);border:1px solid rgba(201,168,76,.2);border-radius:10px;padding:10px 14px;font-size:14px;font-family:'DM Sans',sans-serif;color:#f0e8d8;outline:none;transition:border-color .2s;}
        .search-input::placeholder{color:rgba(240,232,216,.3);}
        .search-input:focus{border-color:rgba(201,168,76,.5);}
        .filter-btns{display:flex;gap:6px;flex-wrap:wrap;}
        .filter-btn{background:rgba(255,255,255,.05);border:1px solid rgba(201,168,76,.15);border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;color:#8b7040;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .15s;}
        .filter-btn.active{background:rgba(201,168,76,.15);border-color:rgba(201,168,76,.4);color:#c9a84c;}
        .filter-btn:hover{background:rgba(201,168,76,.1);}

        /* table / cards */
        .count-label{font-size:12px;color:#6b5a30;margin-bottom:10px;}
        .order-list{display:flex;flex-direction:column;gap:8px;}
        .order-row{
          background:rgba(255,255,255,.04);border:1px solid rgba(201,168,76,.12);
          border-radius:14px;padding:14px 16px;cursor:pointer;
          transition:background .15s,border-color .15s;
          display:flex;justify-content:space-between;align-items:flex-start;gap:12px;
        }
        .order-row:hover{background:rgba(201,168,76,.07);border-color:rgba(201,168,76,.25);}
        .order-row.active{background:rgba(201,168,76,.1);border-color:rgba(201,168,76,.4);}
        .or-left{flex:1;min-width:0;}
        .or-top{display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;}
        .or-id{font-size:12px;font-weight:700;color:#c9a84c;}
        .or-date{font-size:11px;color:#6b5a30;}
        .or-badge{font-size:10px;padding:2px 8px;border-radius:20px;font-weight:700;}
        .or-badge.print{background:rgba(201,168,76,.15);color:#c9a84c;}
        .or-badge.ebook{background:rgba(80,160,220,.15);color:#70b8f0;}
        .or-badge.mn{background:rgba(255,100,80,.1);color:#ff8070;}
        .or-badge.en{background:rgba(80,200,120,.1);color:#60cc80;}
        .or-name{font-size:15px;font-weight:700;color:#f0e8d8;margin-bottom:2px;}
        .or-detail{font-size:12px;color:#8b7040;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
        .or-right{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0;}
        .or-price{font-size:14px;font-weight:700;color:#c9a84c;}
        .del-btn{background:rgba(200,60,40,.12);border:1px solid rgba(200,60,40,.25);color:#e06050;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background .15s;}
        .del-btn:hover{background:rgba(200,60,40,.25);}

        /* detail panel */
        .detail-panel{background:linear-gradient(160deg,rgba(40,28,12,.9),rgba(30,20,8,.95));border:1px solid rgba(201,168,76,.2);border-radius:18px;padding:20px;margin-top:16px;animation:fadeIn .2s ease;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        .dp-title{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:700;color:#c9a84c;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;}
        .dp-close{background:none;border:none;color:#8b7040;font-size:18px;cursor:pointer;}
        .dp-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
        @media(min-width:500px){.dp-grid{grid-template-columns:repeat(3,1fr);}}
        .dp-item{background:rgba(255,255,255,.04);border-radius:10px;padding:10px 12px;}
        .dp-label{font-size:10px;color:#6b5a30;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px;}
        .dp-value{font-size:13px;color:#f0e8d8;font-weight:500;word-break:break-all;}

        .empty{text-align:center;padding:48px 20px;color:#6b5a30;}
        .empty-icon{font-size:40px;margin-bottom:12px;}
        .empty p{font-size:14px;}
      `}</style>

      <div className="admin">
        {/* Header */}
        <div className="admin-header">
          <div>
            <h1 className="admin-title">🎹 Admin <span>Classic Piano Book</span></h1>
          </div>
          <button className="logout-btn" onClick={()=>{ setAuthed(false); setPw(""); }}>Гарах</button>
        </div>

        {/* Stats */}
        <div className="stats">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Нийт захиалга</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.print}</div>
            <div className="stat-label">🖨️ Хэвлэмэл</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.ebook}</div>
            <div className="stat-label">📱 E-Book</div>
          </div>
          <div className="stat-card revenue">
            <div className="stat-value">{(stats.revenue/1000).toFixed(0)}К₮</div>
            <div className="stat-label">Нийт орлого</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <input className="search-input" placeholder="🔍 Нэр, утас, захиалгын дугаараар хайх..."
            value={search} onChange={e=>setSearch(e.target.value)} />
          <div className="filter-btns">
            {([["all","Бүгд"],["print","🖨️ Хэвлэмэл"],["ebook","📱 E-Book"],["mn","🇲🇳 Монгол"],["en","🇬🇧 English"]] as [FilterType,string][]).map(([v,l])=>(
              <button key={v} className={`filter-btn${filter===v?" active":""}`} onClick={()=>setFilter(v)}>{l}</button>
            ))}
          </div>
        </div>

        <p className="count-label">{filtered.length} захиалга харагдаж байна</p>

        {/* Order list */}
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <p>{orders.length === 0 ? "Одоогоор захиалга байхгүй байна" : "Тохирох захиалга олдсонгүй"}</p>
          </div>
        ) : (
          <div className="order-list">
            {filtered.map(o => (
              <div key={o.id}>
                <div className={`order-row${selected===o.id?" active":""}`} onClick={()=>setSelected(selected===o.id?null:o.id)}>
                  <div className="or-left">
                    <div className="or-top">
                      <span className="or-id">{o.id}</span>
                      <span className="or-date">{o.date}</span>
                      <span className={`or-badge ${o.format}`}>{o.format==="print"?"🖨️ Хэвлэмэл":"📱 E-Book"}</span>
                      <span className={`or-badge ${o.lang}`}>{o.lang==="mn"?"🇲🇳":"🇬🇧"}</span>
                    </div>
                    <div className="or-name">{o.name}</div>
                    <div className="or-detail">📱 {o.phone} · {o.format==="ebook" ? `📧 ${o.email}` : `📍 ${o.address}`}</div>
                  </div>
                  <div className="or-right">
                    <span className="or-price">{o.format==="print"?"149,900₮":"79,900₮"}</span>
                    <button className="del-btn" onClick={e=>{ e.stopPropagation(); if(confirm(`${o.id} захиалгыг устгах уу?`)) deleteOrder(o.id); }}>Устгах</button>
                  </div>
                </div>

                {selected===o.id && selectedOrder && (
                  <div className="detail-panel">
                    <div className="dp-title">
                      Захиалгын дэлгэрэнгүй
                      <button className="dp-close" onClick={()=>setSelected(null)}>✕</button>
                    </div>
                    <div className="dp-grid">
                      {[
                        ["Захиалгын №", o.id],
                        ["Огноо", o.date],
                        ["Нэр", o.name],
                        ["Утас", o.phone],
                        ["Хэл", o.lang==="mn"?"🇲🇳 Монгол":"🇬🇧 English"],
                        ["Хувилбар", o.format==="print"?"🖨️ Хэвлэмэл":"📱 E-Book"],
                        ["Үнэ", o.format==="print"?"149,900₮":"79,900₮"],
                        ...(o.format==="ebook"
                          ? [["Email", o.email]]
                          : [["Хаяг", o.address]]
                        ),
                      ].map(([label, value]) => (
                        <div key={label} className="dp-item">
                          <div className="dp-label">{label}</div>
                          <div className="dp-value">{value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}