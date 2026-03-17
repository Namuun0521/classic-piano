"use client";
import { useState, useEffect, useCallback } from "react";

// Order type standalone - page.tsx-с импортлохгүй
interface Order {
  id: string;
  lang: string;
  format: string;
  name: string;
  address: string;
  email: string;
  phone: string;
  date: string;
}

const ADMIN_PASSWORD = "namuun2105!";
const ADMIN_SECRET =
  process.env.NEXT_PUBLIC_ADMIN_SECRET || "cp_admin_secret_2025";

type FilterType = "all" | "print" | "ebook" | "mn" | "en";

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwErr, setPwErr] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        headers: { "x-admin-key": ADMIN_SECRET },
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (data || []).map((o: any) => ({
            id: o.order_id,
            lang: o.book_lang,
            format: o.book_format,
            name: o.cust_name,
            phone: o.cust_phone,
            address: o.address || "",
            email: o.email || "",
            date: new Date(o.created_at).toLocaleDateString("mn-MN"),
          })),
        );
      }
    } catch (e) {
      console.error("fetchOrders error:", e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authed) fetchOrders();
  }, [authed, fetchOrders]);

  const handleLogin = () => {
    if (pw === ADMIN_PASSWORD) {
      setAuthed(true);
      setPwErr(false);
    } else {
      setPwErr(true);
      setPw("");
    }
  };

  const deleteOrder = async (id: string) => {
    if (!confirm(`${id} захиалгыг устгах уу?`)) return;
    try {
      await fetch(`/api/orders?id=${id}`, {
        method: "DELETE",
        headers: { "x-admin-key": ADMIN_SECRET },
      });
      setOrders((o) => o.filter((x) => x.id !== id));
      if (selected === id) setSelected(null);
    } catch (e) {
      console.error("deleteOrder error:", e);
    }
  };

  const filtered = orders
    .filter((o) => {
      if (filter === "print") return o.format === "print";
      if (filter === "ebook") return o.format === "ebook";
      if (filter === "mn") return o.lang === "mn";
      if (filter === "en") return o.lang === "en";
      return true;
    })
    .filter((o) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return (
        (o.name || "").toLowerCase().includes(s) ||
        (o.phone || "").includes(s) ||
        (o.id || "").toLowerCase().includes(s) ||
        (o.address || "").toLowerCase().includes(s) ||
        (o.email || "").toLowerCase().includes(s)
      );
    });

  const stats = {
    total: orders.length,
    print: orders.filter((o) => o.format === "print").length,
    ebook: orders.filter((o) => o.format === "ebook").length,
    revenue: orders.reduce(
      (s, o) => s + (o.format === "print" ? 149900 : 79900),
      0,
    ),
  };

  const selectedOrder = orders.find((o) => o.id === selected);

  /* ── Login ── */
  if (!authed) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;700&display=swap');
          *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
          body{font-family:'DM Sans',sans-serif;background:#0e0c07;min-height:100vh;display:flex;align-items:center;justify-content:center;}
          .wrap{width:100%;max-width:360px;padding:0 20px;}
          .card{background:linear-gradient(160deg,#fdf5f6,#f5e0e4);border-radius:24px;padding:36px 28px;box-shadow:0 16px 48px rgba(0,0,0,.6);}
          .icon{font-size:48px;text-align:center;display:block;margin-bottom:16px;}
          .title{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:700;color:#1c0810;text-align:center;margin-bottom:4px;}
          .sub{font-size:12px;color:#8b3050;text-align:center;margin-bottom:24px;}
          .field{display:flex;flex-direction:column;gap:5px;margin-bottom:14px;}
          .field label{font-size:11px;font-weight:700;color:#4a2030;text-transform:uppercase;letter-spacing:.5px;}
          .field input{background:#fff;border:2px solid rgba(90,10,32,.2);border-radius:12px;padding:13px 15px;font-size:15px;font-family:'DM Sans',sans-serif;color:#1c0810;outline:none;width:100%;transition:border-color .2s;}
          .field input:focus{border-color:#8b3050;}
          .field input.err{border-color:#c84030;background:#fff5f4;}
          .err-msg{font-size:11px;color:#c84030;}
          .btn{width:100%;background:linear-gradient(135deg,#8b3050,#5a0a20);color:#fff;border:none;border-radius:12px;padding:14px;font-size:15px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;transition:opacity .2s;}
          .btn:hover{opacity:.9;}
        `}</style>
        <div className="wrap">
          <div className="card">
            <span className="icon">🔐</span>
            <h1 className="title">Admin хуудас</h1>
            <p className="sub">Classic Piano Book</p>
            <div className="field">
              <label>Нууц үг</label>
              <input
                className={pwErr ? "err" : ""}
                type="password"
                placeholder="Нууц үгээ оруулна уу"
                value={pw}
                onChange={(e) => {
                  setPw(e.target.value);
                  setPwErr(false);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                autoFocus
              />
              {pwErr && <span className="err-msg">Нууц үг буруу байна</span>}
            </div>
            <button className="btn" onClick={handleLogin}>
              Нэвтрэх →
            </button>
          </div>
        </div>
      </>
    );
  }

  /* ── Dashboard ── */
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'DM Sans',sans-serif;background:#0e0c07;min-height:100vh;color:#f0e8d8;}
        .admin{max-width:900px;margin:0 auto;padding:24px 16px 60px;}
        .admin-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px;}
        .admin-title{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:700;color:#e8a0b0;}
        .admin-title span{font-size:13px;font-weight:400;color:#8b6070;margin-left:8px;font-family:'DM Sans',sans-serif;}
        .header-btns{display:flex;gap:8px;}
        .icon-btn{background:rgba(139,48,80,.15);border:1px solid rgba(139,48,80,.3);color:#e8a0b0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background .15s;display:flex;align-items:center;gap:5px;}
        .icon-btn:hover{background:rgba(139,48,80,.25);}
        .stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:24px;}
        @media(min-width:600px){.stats{grid-template-columns:repeat(4,1fr);}}
        .stat-card{background:rgba(139,48,80,.1);border:1px solid rgba(139,48,80,.2);border-radius:16px;padding:16px;}
        .stat-value{font-size:28px;font-weight:700;color:#e8a0b0;font-family:'Cormorant Garamond',serif;}
        .stat-label{font-size:11px;color:#8b6070;text-transform:uppercase;letter-spacing:.5px;margin-top:3px;}
        .stat-card.rev .stat-value{font-size:20px;}
        .toolbar{display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;align-items:center;}
        .search-input{flex:1;min-width:180px;background:rgba(255,255,255,.06);border:1px solid rgba(139,48,80,.2);border-radius:10px;padding:10px 14px;font-size:14px;font-family:'DM Sans',sans-serif;color:#f0e8d8;outline:none;transition:border-color .2s;}
        .search-input::placeholder{color:rgba(240,232,216,.3);}
        .search-input:focus{border-color:rgba(139,48,80,.5);}
        .filter-btns{display:flex;gap:6px;flex-wrap:wrap;}
        .filter-btn{background:rgba(255,255,255,.05);border:1px solid rgba(139,48,80,.15);border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;color:#8b6070;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .15s;}
        .filter-btn.active{background:rgba(139,48,80,.18);border-color:rgba(139,48,80,.4);color:#e8a0b0;}
        .filter-btn:hover{background:rgba(139,48,80,.1);}
        .count{font-size:12px;color:#6b4050;margin-bottom:10px;}
        .order-list{display:flex;flex-direction:column;gap:8px;}
        .order-row{background:rgba(255,255,255,.04);border:1px solid rgba(139,48,80,.12);border-radius:14px;padding:14px 16px;cursor:pointer;transition:background .15s,border-color .15s;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;}
        .order-row:hover{background:rgba(139,48,80,.08);border-color:rgba(139,48,80,.25);}
        .order-row.sel{background:rgba(139,48,80,.12);border-color:rgba(139,48,80,.4);}
        .or-left{flex:1;min-width:0;}
        .or-top{display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;}
        .or-id{font-size:12px;font-weight:700;color:#e8a0b0;}
        .or-date{font-size:11px;color:#6b4050;}
        .badge{font-size:10px;padding:2px 8px;border-radius:20px;font-weight:700;}
        .badge.print{background:rgba(139,48,80,.18);color:#e8a0b0;}
        .badge.ebook{background:rgba(80,160,220,.15);color:#70b8f0;}
        .badge.mn{background:rgba(255,100,80,.1);color:#ff8070;}
        .badge.en{background:rgba(80,200,120,.1);color:#60cc80;}
        .or-name{font-size:15px;font-weight:700;color:#f0e8d8;margin-bottom:2px;}
        .or-detail{font-size:12px;color:#8b6070;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .or-right{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0;}
        .or-price{font-size:14px;font-weight:700;color:#e8a0b0;}
        .del-btn{background:rgba(200,60,40,.12);border:1px solid rgba(200,60,40,.25);color:#e06050;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background .15s;}
        .del-btn:hover{background:rgba(200,60,40,.25);}
        .detail{background:rgba(40,10,18,.9);border:1px solid rgba(139,48,80,.2);border-radius:18px;padding:20px;margin-top:8px;animation:fi .2s ease;}
        @keyframes fi{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        .detail-title{font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:700;color:#e8a0b0;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;}
        .detail-close{background:none;border:none;color:#8b6070;font-size:18px;cursor:pointer;}
        .detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
        @media(min-width:500px){.detail-grid{grid-template-columns:repeat(3,1fr);}}
        .di{background:rgba(255,255,255,.04);border-radius:10px;padding:10px 12px;}
        .di-label{font-size:10px;color:#6b4050;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px;}
        .di-value{font-size:13px;color:#f0e8d8;font-weight:500;word-break:break-all;}
        .empty{text-align:center;padding:48px 20px;color:#6b4050;}
        .empty-icon{font-size:40px;margin-bottom:12px;}
        .loading{text-align:center;padding:40px;color:#8b6070;font-size:14px;}
        .spinner{display:inline-block;width:20px;height:20px;border:2px solid rgba(139,48,80,.2);border-top-color:#e8a0b0;border-radius:50%;animation:spin .6s linear infinite;margin-right:8px;vertical-align:middle;}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>

      <div className="admin">
        {/* Header */}
        <div className="admin-header">
          <h1 className="admin-title">
            🎹 Admin <span>Classic Piano Book</span>
          </h1>
          <div className="header-btns">
            <button className="icon-btn" onClick={fetchOrders}>
              🔄 Шинэчлэх
            </button>
            <button
              className="icon-btn"
              onClick={() => {
                setAuthed(false);
                setPw("");
              }}
            >
              Гарах
            </button>
          </div>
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
          <div className="stat-card rev">
            <div className="stat-value">
              {(stats.revenue / 1000).toFixed(0)}К₮
            </div>
            <div className="stat-label">Нийт орлого</div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <input
            className="search-input"
            placeholder="🔍 Нэр, утас, ID, хаяг, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="filter-btns">
            {(
              [
                ["all", "Бүгд"],
                ["print", "🖨️ Хэвлэмэл"],
                ["ebook", "📱 E-Book"],
                ["mn", "🇲🇳 Монгол"],
                ["en", "🇬🇧 English"],
              ] as [FilterType, string][]
            ).map(([v, l]) => (
              <button
                key={v}
                className={`filter-btn${filter === v ? " active" : ""}`}
                onClick={() => setFilter(v)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="loading">
            <span className="spinner" />
            Ачаалж байна...
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <p>
              {orders.length === 0
                ? "Одоогоор захиалга байхгүй байна"
                : "Тохирох захиалга олдсонгүй"}
            </p>
          </div>
        ) : (
          <>
            <p className="count">{filtered.length} захиалга</p>
            <div className="order-list">
              {filtered.map((o) => (
                <div key={o.id}>
                  <div
                    className={`order-row${selected === o.id ? " sel" : ""}`}
                    onClick={() => setSelected(selected === o.id ? null : o.id)}
                  >
                    <div className="or-left">
                      <div className="or-top">
                        <span className="or-id">{o.id}</span>
                        <span className="or-date">{o.date}</span>
                        <span className={`badge ${o.format}`}>
                          {o.format === "print" ? "🖨️ Хэвлэмэл" : "📱 E-Book"}
                        </span>
                        <span className={`badge ${o.lang}`}>
                          {o.lang === "mn" ? "🇲🇳" : "🇬🇧"}
                        </span>
                      </div>
                      <div className="or-name">{o.name}</div>
                      <div className="or-detail">
                        📱 {o.phone}
                        {o.email ? ` · 📧 ${o.email}` : ""}
                        {o.format === "print" && o.address
                          ? ` · 📍 ${o.address}`
                          : ""}
                      </div>
                    </div>
                    <div className="or-right">
                      <span className="or-price">
                        {o.format === "print" ? "149,900₮" : "79,900₮"}
                      </span>
                      <button
                        className="del-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteOrder(o.id);
                        }}
                      >
                        Устгах
                      </button>
                    </div>
                  </div>

                  {/* Detail panel */}
                  {selected === o.id && selectedOrder && (
                    <div className="detail">
                      <div className="detail-title">
                        Захиалгын дэлгэрэнгүй
                        <button
                          className="detail-close"
                          onClick={() => setSelected(null)}
                        >
                          ✕
                        </button>
                      </div>
                      <div className="detail-grid">
                        {[
                          ["Захиалгын №", o.id],
                          ["Огноо", o.date],
                          ["Нэр", o.name],
                          ["Утас", o.phone],
                          ["Хэл", o.lang === "mn" ? "🇲🇳 Монгол" : "🇬🇧 English"],
                          [
                            "Хувилбар",
                            o.format === "print" ? "🖨️ Хэвлэмэл" : "📱 E-Book",
                          ],
                          [
                            "Үнэ",
                            o.format === "print" ? "149,900₮" : "79,900₮",
                          ],
                          ...(o.email ? [["Email", o.email]] : []),
                          ...(o.format === "print"
                            ? [["Хаяг", o.address]]
                            : []),
                        ].map(([label, value]) => (
                          <div key={String(label)} className="di">
                            <div className="di-label">{label}</div>
                            <div className="di-value">{value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
