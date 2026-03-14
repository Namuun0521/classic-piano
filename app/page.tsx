"use client";
import { useState, useEffect } from "react";

// ─── EmailJS тохиргоо ─────────────────────────────────────────────────────
// 1. npm install @emailjs/browser
// 2. https://www.emailjs.com бүртгэл үүсгэнэ
// 3. Gmail service нэмж, template үүсгэнэ
// 4. .env.local файлд дараахыг нэмнэ:
//    NEXT_PUBLIC_EMAILJS_SERVICE_ID=service_xxxxxxx
//    NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=template_xxxxxxx
//    NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxx
// ─────────────────────────────────────────────────────────────────────────

const EMAILJS_SERVICE  = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID  || "";
const EMAILJS_TEMPLATE = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "";
const EMAILJS_KEY      = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY  || "";
const ADMIN_EMAIL      = "turboldnamuun@gmail.com";

async function sendOrderEmail(order: Order) {
  if (!EMAILJS_SERVICE || !EMAILJS_TEMPLATE || !EMAILJS_KEY) return;
  try {
    const { send } = await import("@emailjs/browser");
    await send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, {
      to_email:    ADMIN_EMAIL,
      order_id:    order.id,
      order_date:  order.date,
      cust_name:   order.name,
      cust_phone:  order.phone,
      book_lang:   order.lang === "mn" ? "🇲🇳 Монгол" : "🇬🇧 English",
      book_format: order.format === "print" ? "🖨️ Хэвлэмэл – 149,900₮" : "📱 E-Book – 79,900₮",
      delivery:    order.format === "print" ? order.address : `PDF → ${order.email}`,
    }, EMAILJS_KEY);
  } catch (e) {
    console.error("EmailJS error:", e);
  }
}

// ─── Types ────────────────────────────────────────────────────────────────
type Lang   = "mn" | "en";
type Format = "print" | "ebook";
type Step   = "login" | "form" | "payment" | "success";

export interface Order {
  id: string; lang: Lang; format: Format;
  name: string; address: string; email: string; phone: string; date: string;
}

const LS_KEY = "cp_orders";

function loadOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch { return []; }
}
function saveOrders(orders: Order[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_KEY, JSON.stringify(orders));
}

// ─── Constants ────────────────────────────────────────────────────────────
const BOOK_PRICE  = { print: "149,900₮", ebook: "79,900₮" };
const OWNER_PHONE = "8619-0521";
const BANK = { name: "Хаан банк", account: "5312372822", iban: "MN32000500 5312372822", owner: "Намуун" };

// ─── Accordion data ───────────────────────────────────────────────────────
const accordions = [
  {
    id: "about", title: "📖 Номын тухай",
    body: () => (
      <div className="acc-body">
        <p className="acc-lead">
          Хөгжмийн анхан болон дунд шатны сурагчдад зориулсан төгөлдөр хуурын хялбаршуулсан сурах бичиг. Хүүхэд болон насанд хүрэгчдэд тохиромжтой.
        </p>
        <div className="feature-grid">
          {[
            ["🎵","Онолын мэдлэг","Заавал ойлгох бүхий л онолын хэсгүүд"],
            ["🖐️","Гарын байрлал","Зөв техник, байрлалын дэлгэрэнгүй тайлбар"],
            ["🎼","Гамма","Бүх гаммын дасгалууд дэс дараатайгаар"],
            ["🎹","24 дуу","Дэлхийн алдартай классик аялгуунууд"],
          ].map(([icon,title,desc]) => (
            <div key={String(title)} className="feature-card">
              <span className="f-icon">{icon}</span><strong>{title}</strong><p>{desc}</p>
            </div>
          ))}
        </div>
        <div className="tag-row">
          {["🧒 Хүүхэд & насанд хүрэгч","📐 A4 хэмжээ","📄 85 хуудас","✨ Гоёмсог дизайн"].map(t=>(
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "price", title: "💰 Үнэ & хувилбарууд",
    body: () => (
      <div className="acc-body">
        <p className="acc-note">Монгол болон Англи хувилбар — агуулга яг ижил, хэл өөр.</p>
        <div className="price-cards">
          <div className="price-card gold">
            <div className="pc-icon">🖨️</div>
            <div className="pc-label">Хэвлэмэл ном</div>
            <div className="pc-price">149,900₮</div>
            <ul className="pc-feats">
              <li>✓ A4, 85 хуудас</li><li>✓ Чанартай хэвлэл</li>
              <li>✓ Монгол эсвэл Англи</li><li>✓ УБ-д үнэгүй хүргэлт</li>
            </ul>
          </div>
          <div className="price-card silver">
            <div className="pc-icon">📱</div>
            <div className="pc-label">E-Book (PDF)</div>
            <div className="pc-price">79,900₮</div>
            <ul className="pc-feats">
              <li>✓ PDF файл</li><li>✓ Дансаар төлнө</li>
              <li>✓ Монгол эсвэл Англи</li><li>✓ Email рүү илгээнэ</li>
            </ul>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "delivery", title: "🚚 Хүргэлт",
    body: () => (
      <div className="acc-body">
        <div className="del-rows">
          {[["🏙️ Улаанбаатар хот","Үнэгүй","green"],["🌏 Орон нутаг","Нэмэлт төлбөртэй",""],["✈️ Гадаад улс","Нэмэлт төлбөртэй",""],["📱 E-Book","Дансаар төлсний дараа email","green"]].map(([l,p,c])=>(
            <div key={String(l)} className={`del-row${c?" "+c:""}`}>
              <span>{l}</span><span className={`del-price${c?" free":""}`}>{p}</span>
            </div>
          ))}
        </div>
        <div className="del-steps">
          {["Захиалга өгнө","Утсаар холбоо барина (хэвлэмэл)","Төлбөр хийнэ","Хүргэнэ / Email рүү PDF илгээнэ"].map((s,i)=>(
            <div key={i} className="del-step"><div className="ds-num">{i+1}</div><span>{s}</span></div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "faq", title: "❓ Түгээмэл асуулт",
    body: () => (
      <div className="acc-body faq">
        {[
          ["Монгол ба Англи хувилбар ялгаатай юу?","Агуулга яг ижил — зөвхөн хэл өөр."],
          ["E-Book яаж авах вэ?","Дансаар 79,900₮ төлөөд утга дээр утасны дугаар эсвэл email хаягаа бичнэ үү. Төлбөр батлагдсаны дараа PDF илгээнэ."],
          ["Хэвлэмэл ном хэзээ хүрнэ вэ?","Захиалга баталгаажсанаас хойш Улаанбаатарт 1–2 хоногт хүргэнэ."],
          ["Буцааж авах боломжтой юу?","Хэвлэмэл ном гэмтэлгүй нөхцөлд 3 хоногийн дотор буцааж авах боломжтой."],
        ].map(([q,a])=>(
          <div key={String(q)} className="faq-item"><strong>{q}</strong><p>{a}</p></div>
        ))}
      </div>
    ),
  },
];

// ─── Component ────────────────────────────────────────────────────────────
export default function Home() {
  const [open, setOpen]           = useState<string|null>("about");
  const [showModal, setShowModal] = useState(false);
  const [step, setStep]           = useState<Step>("login");
  const [phone, setPhone]         = useState("");
  const [phoneErr, setPhoneErr]   = useState("");
  const [lang, setLang]           = useState<Lang>("mn");
  const [format, setFormat]       = useState<Format>("print");
  const [custName, setCustName]   = useState("");
  const [address, setAddress]     = useState("");
  const [email, setEmail]         = useState("");
  const [emailErr, setEmailErr]   = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied]       = useState<string|null>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  useEffect(() => { setAllOrders(loadOrders()); }, []);

  const myOrders = allOrders.filter(o => o.phone === phone);

  const handleLogin = () => {
    if (!phone.match(/^\d{8}$/)) { setPhoneErr("8 оронтой дугаар оруулна уу"); return; }
    setPhoneErr(""); setStep("form");
  };

  const handleForm = () => {
    if (!custName.trim()) return;
    if (format === "print" && !address.trim()) return;
    if (format === "ebook") {
      if (!email.trim() || !email.includes("@")) { setEmailErr("Зөв email хаяг оруулна уу"); return; }
      setEmailErr(""); setStep("payment"); return;
    }
    submitOrder();
  };

  const submitOrder = () => {
    setSubmitting(true);
    setTimeout(async () => {
      const order: Order = {
        id:      `CP-${Date.now().toString().slice(-6)}`,
        lang, format, name: custName,
        address: format === "ebook" ? email : address,
        email, phone,
        date:    new Date().toLocaleDateString("mn-MN"),
      };
      const updated = [order, ...allOrders];
      setAllOrders(updated);
      saveOrders(updated);
      await sendOrderEmail(order);
      setSubmitting(false);
      setStep("success");
    }, 600);
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(()=>setCopied(null),2000); });
  };

  const closeModal = () => setShowModal(false);
  const resetAll = () => { setStep("login"); setPhone(""); setCustName(""); setAddress(""); setEmail(""); setShowModal(false); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@300;400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'DM Sans',sans-serif;background:#0e0c07;min-height:100vh;color:#1c1208;}
        .page{min-height:100vh;padding-bottom:100px;background:radial-gradient(ellipse 80% 40% at 50% -5%,rgba(201,168,76,.16) 0%,transparent 65%),#0e0c07;}
        .container{max-width:480px;margin:0 auto;}
        .hero{background:linear-gradient(170deg,#f5ecd8 0%,#eddfc4 55%,#dfd0a8 100%);padding:44px 24px 38px;border-radius:0 0 36px 36px;box-shadow:0 12px 48px rgba(0,0,0,.55);text-align:center;position:relative;overflow:hidden;}
        .hero::before{content:'';position:absolute;top:-20px;right:-20px;width:120px;height:120px;background:radial-gradient(circle,rgba(201,168,76,.2),transparent 70%);border-radius:50%;}
        .hero-eyebrow{font-size:11px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:#9b7a1a;margin-bottom:12px;}
        .hero-title{font-family:'Cormorant Garamond',serif;font-size:50px;font-weight:700;line-height:.95;color:#150f02;letter-spacing:-1px;}
        .hero-title em{color:#9b7a1a;font-style:normal;}
        .hero-divider{width:48px;height:2px;background:linear-gradient(90deg,transparent,#c9a84c,transparent);margin:16px auto;}
        .hero-desc{font-size:13.5px;color:#5c4520;line-height:1.75;max-width:290px;margin:0 auto 20px;}
        .hero-badges{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;}
        .hero-badge{background:rgba(155,122,26,.12);border:1px solid rgba(155,122,26,.25);color:#7a5c10;font-size:12px;font-weight:500;padding:5px 13px;border-radius:20px;}
        .book-showcase{margin:18px 16px 0;background:linear-gradient(135deg,#f9f3e8,#f1e7cf);border-radius:22px;padding:18px;box-shadow:0 4px 24px rgba(0,0,0,.32);display:flex;gap:16px;align-items:center;}
        .book-cover{width:78px;height:106px;flex-shrink:0;background:linear-gradient(160deg,#1a0f02,#2d1e08);border-radius:3px 10px 10px 3px;box-shadow:4px 4px 16px rgba(0,0,0,.45),-1px 0 0 rgba(255,255,255,.05);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;position:relative;overflow:hidden;}
        .book-cover::before{content:'';position:absolute;left:6px;top:0;bottom:0;width:1px;background:rgba(201,168,76,.3);}
        .bc-emoji{font-size:26px;}.bc-title{font-family:'Cormorant Garamond',serif;font-size:8.5px;font-weight:600;color:#c9a84c;text-align:center;line-height:1.3;padding:0 8px;}
        .book-meta{flex:1;}.book-name{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:700;color:#150f02;line-height:1.2;margin-bottom:3px;}
        .book-sub{font-size:11px;color:#8b6914;margin-bottom:10px;}
        .price-row{display:flex;gap:8px;flex-wrap:wrap;}
        .pr{background:rgba(155,122,26,.1);border:1px solid rgba(155,122,26,.2);border-radius:10px;padding:7px 11px;display:flex;flex-direction:column;}
        .pr-label{font-size:9.5px;color:#9b7a1a;font-weight:700;text-transform:uppercase;letter-spacing:.5px;}
        .pr-price{font-size:15px;font-weight:700;color:#150f02;}
        .accordion{margin:12px 16px 0;}
        .acc-item{background:linear-gradient(135deg,#f9f3e8,#f1e7cf);border-radius:18px;margin-bottom:10px;box-shadow:0 2px 14px rgba(0,0,0,.28);overflow:hidden;transition:transform .15s;}
        .acc-item:hover{transform:translateY(-1px);}
        .acc-btn{width:100%;background:none;border:none;padding:17px 20px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;text-align:left;}
        .acc-btn-title{font-size:14.5px;font-weight:700;color:#1c1208;}
        .acc-chev{font-size:16px;color:#9b7a1a;transition:transform .3s;display:inline-block;}
        .acc-chev.open{transform:rotate(180deg);}
        .acc-content{padding:0 20px 18px;border-top:1px solid rgba(155,122,26,.15);animation:sd .2s ease;}
        @keyframes sd{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
        .acc-body{padding-top:14px;}.acc-lead{font-size:13px;color:#5c4520;line-height:1.7;margin-bottom:14px;}
        .acc-note{font-size:12px;color:#7a5c30;margin-bottom:14px;font-style:italic;}
        .feature-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;}
        .feature-card{background:rgba(155,122,26,.07);border-radius:12px;padding:11px;border:1px solid rgba(155,122,26,.14);}
        .f-icon{font-size:20px;display:block;margin-bottom:3px;}
        .feature-card strong{font-size:12px;color:#1c1208;display:block;margin-bottom:2px;}
        .feature-card p{font-size:11px;color:#7a5c30;line-height:1.4;}
        .tag-row{display:flex;flex-wrap:wrap;gap:6px;}
        .tag{font-size:11px;background:rgba(155,122,26,.11);border:1px solid rgba(155,122,26,.2);color:#7a5c10;padding:4px 10px;border-radius:20px;}
        .price-cards{display:grid;grid-template-columns:1fr 1fr;gap:9px;}
        .price-card{border-radius:16px;padding:15px;border:1px solid;}
        .price-card.gold{background:linear-gradient(135deg,rgba(201,168,76,.14),rgba(155,122,26,.07));border-color:rgba(201,168,76,.32);}
        .price-card.silver{background:rgba(155,122,26,.05);border-color:rgba(155,122,26,.18);}
        .pc-icon{font-size:26px;margin-bottom:5px;}.pc-label{font-size:12px;font-weight:700;color:#3c2a10;margin-bottom:3px;}
        .pc-price{font-size:19px;font-weight:700;color:#9b7a1a;margin-bottom:9px;}
        .pc-feats{list-style:none;display:flex;flex-direction:column;gap:3px;}.pc-feats li{font-size:11px;color:#5c4520;}
        .del-rows{display:flex;flex-direction:column;gap:7px;margin-bottom:14px;}
        .del-row{display:flex;justify-content:space-between;align-items:center;padding:9px 13px;background:rgba(155,122,26,.07);border-radius:10px;font-size:13px;color:#3c2a10;}
        .del-row.green{background:rgba(30,140,80,.07);border:1px solid rgba(30,140,80,.18);}
        .del-price{font-weight:700;font-size:12px;color:#7a5c30;}.del-price.free{color:#1e8c50;}
        .del-steps{display:flex;flex-direction:column;gap:9px;}
        .del-step{display:flex;align-items:center;gap:10px;font-size:13px;color:#3c2a10;}
        .ds-num{width:26px;height:26px;flex-shrink:0;border-radius:50%;background:linear-gradient(135deg,#c9a84c,#8b6914);color:#1a0e05;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(139,105,20,.3);}
        .faq{display:flex;flex-direction:column;gap:11px;}
        .faq-item{padding:11px 13px;background:rgba(155,122,26,.06);border-radius:12px;border-left:3px solid #c9a84c;}
        .faq-item strong{font-size:13px;color:#1c1208;display:block;margin-bottom:3px;}
        .faq-item p{font-size:12px;color:#5c4520;line-height:1.6;}
        .bottom-bar{position:fixed;bottom:0;left:0;right:0;padding:14px 16px 22px;background:linear-gradient(to top,#0e0c07 72%,transparent);z-index:100;}
        .order-btn{width:100%;max-width:480px;display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(135deg,#e8c84a 0%,#b89020 50%,#e8c84a 100%);background-size:200% auto;color:#150f02;border:none;border-radius:16px;padding:17px 24px;font-family:'DM Sans',sans-serif;font-size:16px;font-weight:700;cursor:pointer;box-shadow:0 4px 24px rgba(201,168,76,.42);margin:0 auto;transition:background-position .3s,transform .15s,box-shadow .15s;}
        .order-btn:hover{background-position:right center;transform:translateY(-2px);box-shadow:0 6px 32px rgba(201,168,76,.52);}
        .overlay{position:fixed;inset:0;background:rgba(8,6,2,.88);backdrop-filter:blur(8px);z-index:200;display:flex;align-items:flex-end;justify-content:center;animation:fi .2s ease;}
        @keyframes fi{from{opacity:0}to{opacity:1}}
        .modal{background:linear-gradient(160deg,#f8f2e6,#eddfc8);border-radius:28px 28px 0 0;padding:24px 22px 40px;width:100%;max-width:480px;position:relative;animation:su .3s cubic-bezier(.34,1.56,.64,1);box-shadow:0 -8px 48px rgba(0,0,0,.5);max-height:92vh;overflow-y:auto;}
        @keyframes su{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .modal-handle{width:40px;height:4px;background:rgba(155,122,26,.25);border-radius:2px;margin:0 auto 20px;}
        .modal-close{position:absolute;top:20px;right:20px;width:32px;height:32px;background:rgba(155,122,26,.15);border:none;border-radius:50%;font-size:14px;cursor:pointer;color:#5c4520;display:flex;align-items:center;justify-content:center;}
        .modal-title{font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:700;color:#150f02;text-align:center;margin-bottom:20px;}
        .field{display:flex;flex-direction:column;gap:5px;margin-bottom:12px;}
        .field label{font-size:11px;font-weight:700;color:#5c4520;text-transform:uppercase;letter-spacing:.5px;}
        .field input{background:#fff;border:2px solid rgba(155,122,26,.2);border-radius:12px;padding:13px 15px;font-size:15px;font-family:'DM Sans',sans-serif;color:#1c1208;transition:border-color .2s;outline:none;width:100%;}
        .field input:focus{border-color:#c9a84c;}.field input.err{border-color:#c84030;background:#fff5f4;}
        .err-msg{font-size:11px;color:#c84030;}
        .sel-label{font-size:11px;font-weight:700;color:#5c4520;text-transform:uppercase;letter-spacing:.5px;margin-bottom:7px;}
        .selector{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;}
        .sel-btn{border:2px solid rgba(155,122,26,.2);background:#fff;border-radius:12px;padding:13px 10px;cursor:pointer;transition:all .15s;text-align:center;font-family:'DM Sans',sans-serif;}
        .sel-btn .sb-icon{font-size:22px;display:block;margin-bottom:3px;}
        .sel-btn .sb-name{font-size:13px;font-weight:700;color:#1c1208;display:block;}
        .sel-btn .sb-price{font-size:12px;color:#8b6914;font-weight:500;}
        .sel-btn.active{border-color:#c9a84c;background:rgba(201,168,76,.09);box-shadow:0 0 0 3px rgba(201,168,76,.14);}
        .summary{background:rgba(155,122,26,.09);border-radius:14px;padding:13px;border:1px solid rgba(155,122,26,.18);margin-bottom:14px;}
        .sum-title{font-size:11px;font-weight:700;color:#7a5c10;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;}
        .sum-row{display:flex;justify-content:space-between;font-size:13px;color:#3c2a10;margin-bottom:4px;}
        .sum-row strong{color:#150f02;}
        .sum-total{display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:8px;border-top:1px solid rgba(155,122,26,.2);}
        .sum-total span{font-size:13px;color:#5c4520;}.sum-total strong{font-size:20px;color:#9b7a1a;}
        .bank-card{background:linear-gradient(135deg,#1a0f02,#2d1e08);border-radius:20px;padding:20px;margin-bottom:16px;position:relative;overflow:hidden;box-shadow:0 6px 24px rgba(0,0,0,.4);}
        .bank-card::before{content:'';position:absolute;top:-30px;right:-30px;width:100px;height:100px;background:radial-gradient(circle,rgba(201,168,76,.15),transparent 70%);border-radius:50%;}
        .bank-card-title{font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:#c9a84c;margin-bottom:14px;}
        .bank-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;}
        .bank-label{font-size:11px;color:rgba(255,255,255,.5);text-transform:uppercase;letter-spacing:.5px;}
        .bank-value{font-size:14px;font-weight:700;color:#f5ecd8;}
        .bank-account{font-size:20px;font-weight:700;color:#f5ecd8;letter-spacing:2px;margin:4px 0 2px;}
        .bank-iban{font-size:11px;color:rgba(255,255,255,.45);margin-bottom:14px;}
        .copy-btn{display:flex;align-items:center;gap:6px;background:rgba(201,168,76,.15);border:1px solid rgba(201,168,76,.3);border-radius:10px;padding:10px 14px;cursor:pointer;color:#c9a84c;font-size:13px;font-weight:700;font-family:'DM Sans',sans-serif;transition:background .15s;width:100%;justify-content:center;}
        .copy-btn:hover{background:rgba(201,168,76,.25);}.copy-btn.copied{background:rgba(30,140,80,.2);border-color:rgba(30,140,80,.3);color:#4ec87a;}
        .utga-box{background:rgba(255,255,255,.06);border:1px solid rgba(201,168,76,.2);border-radius:12px;padding:12px 14px;margin-bottom:0;}
        .utga-label{font-size:10px;color:rgba(255,255,255,.4);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px;}
        .utga-value{font-size:13px;color:#f5ecd8;font-weight:500;}.utga-note{font-size:11px;color:rgba(255,255,255,.35);margin-top:3px;}
        .email-highlight{background:rgba(155,122,26,.1);border-radius:10px;padding:10px 14px;margin-bottom:16px;border:1px solid rgba(155,122,26,.2);}
        .eh-label{font-size:10px;color:#8b6914;font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px;}
        .eh-value{font-size:14px;font-weight:700;color:#150f02;}
        .payment-note{font-size:12px;color:#5c4520;text-align:center;line-height:1.6;margin-bottom:16px;}
        .btn{width:100%;background:linear-gradient(135deg,#c9a84c,#8b6914);color:#150f02;border:none;border-radius:14px;padding:15px;font-size:15px;font-weight:700;font-family:'DM Sans',sans-serif;cursor:pointer;transition:opacity .2s,transform .15s;display:flex;align-items:center;justify-content:center;gap:8px;}
        .btn:hover{opacity:.9;transform:translateY(-1px);}.btn:disabled{opacity:.42;cursor:not-allowed;transform:none;}
        .btn.outline{background:none;border:2px solid rgba(155,122,26,.28);color:#8b6914;margin-top:8px;}
        .back-btn{background:none;border:none;color:#8b6914;font-size:13px;cursor:pointer;padding:0;margin-bottom:14px;display:flex;align-items:center;gap:4px;font-family:'DM Sans',sans-serif;}
        .prev-orders{margin-top:18px;}.po-title{font-size:14px;font-weight:700;color:#1c1208;margin-bottom:9px;}
        .po-card{background:#fff;border-radius:12px;padding:13px;margin-bottom:8px;border:1px solid rgba(155,122,26,.14);}
        .po-header{display:flex;justify-content:space-between;margin-bottom:5px;}
        .po-id{font-size:11px;color:#8b6914;font-weight:700;}
        .po-status{font-size:11px;background:rgba(201,168,76,.14);color:#8b6914;padding:2px 8px;border-radius:6px;font-weight:700;}
        .po-book{font-size:14px;font-weight:700;color:#1c1208;margin-bottom:3px;}.po-detail{font-size:12px;color:#7a5c30;}
        .success{text-align:center;padding:16px 0;}
        .success-icon{font-size:54px;animation:pop .4s cubic-bezier(.34,1.56,.64,1);}
        @keyframes pop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}
        .success-title{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:700;color:#150f02;margin:12px 0 6px;}
        .success-sub{font-size:13px;color:#5c4520;line-height:1.7;}
        .contact-box{margin-top:16px;background:rgba(155,122,26,.1);border-radius:14px;padding:16px;border:1px solid rgba(155,122,26,.2);text-align:center;}
        .cb-label{font-size:11px;color:#8b6914;font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;}
        .cb-phone{font-size:26px;font-weight:700;color:#150f02;letter-spacing:2px;}
        .cb-note{font-size:12px;color:#7a5c30;margin-top:5px;line-height:1.5;}
        .spinner{width:18px;height:18px;border:2px solid rgba(20,10,0,.2);border-top-color:#150f02;border-radius:50%;animation:spin .6s linear infinite;}
        @keyframes spin{to{transform:rotate(360deg)}}
        @media(min-width:480px){.bottom-bar{display:flex;justify-content:center;}}
      `}</style>

      <div className="page">
        <div className="container">
          <div className="hero">
            <p className="hero-eyebrow">Захиалгаар авах боломжтой</p>
            <h1 className="hero-title">Classic<br/><em>Piano</em> Book</h1>
            <div className="hero-divider"/>
            <p className="hero-desc">Хуурын анхан болон дунд шатны сурагчдад зориулсан, онол болон дасгалыг хамарсан бүрэн гүйцэд сурах бичиг.</p>
            <div className="hero-badges">
              {["🇲🇳 Монгол хэл","🇬🇧 English","📖 Хэвлэмэл","📱 E-Book PDF"].map(b=>(
                <span key={b} className="hero-badge">{b}</span>
              ))}
            </div>
          </div>

          <div className="book-showcase">
            <div className="book-cover">
              <span className="bc-emoji">🎹</span>
              <span className="bc-title">CLASSIC PIANO BOOK</span>
            </div>
            <div className="book-meta">
              <p className="book-name">Classic Piano Book</p>
              <p className="book-sub">📞 {OWNER_PHONE}</p>
              <div className="price-row">
                <div className="pr"><span className="pr-label">🖨️ Хэвлэмэл</span><span className="pr-price">149,900₮</span></div>
                <div className="pr"><span className="pr-label">📱 E-Book</span><span className="pr-price">79,900₮</span></div>
              </div>
            </div>
          </div>

          <div className="accordion">
            {accordions.map(a => (
              <div key={a.id} className="acc-item">
                <button className="acc-btn" onClick={()=>setOpen(open===a.id?null:a.id)}>
                  <span className="acc-btn-title">{a.title}</span>
                  <span className={`acc-chev${open===a.id?" open":""}`}>⌄</span>
                </button>
                {open===a.id && <div className="acc-content">{a.body()}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bottom-bar">
        <button className="order-btn" onClick={()=>setShowModal(true)}>🎹 Захиалга өгөх</button>
      </div>

      {showModal && (
        <div className="overlay" onClick={e=>{ if(e.target===e.currentTarget) closeModal(); }}>
          <div className="modal">
            <div className="modal-handle"/>
            <button className="modal-close" onClick={closeModal}>✕</button>

            {step==="login" && (
              <>
                <p className="modal-title">📱 Нэвтрэх</p>
                <div className="field">
                  <label>Утасны дугаар</label>
                  <input className={phoneErr?"err":""} type="tel" inputMode="numeric" placeholder="99001234"
                    value={phone} onChange={e=>{ setPhone(e.target.value.replace(/\D/g,"").slice(0,8)); setPhoneErr(""); }}
                    onKeyDown={e=>e.key==="Enter"&&handleLogin()} />
                  {phoneErr && <span className="err-msg">{phoneErr}</span>}
                </div>
                <button className="btn" onClick={handleLogin}>Үргэлжлүүлэх →</button>
                {myOrders.length > 0 && (
                  <div className="prev-orders">
                    <p className="po-title">Өмнөх захиалгууд</p>
                    {myOrders.map(o=>(
                      <div key={o.id} className="po-card">
                        <div className="po-header"><span className="po-id">{o.id}</span><span className="po-status">Хүлээж байна</span></div>
                        <p className="po-book">🎹 {o.lang==="mn"?"Монгол":"English"} / {o.format==="print"?"Хэвлэмэл":"E-Book"}</p>
                        <p className="po-detail">{o.date} · {o.address}</p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {step==="form" && (
              <>
                <button className="back-btn" onClick={()=>setStep("login")}>← Буцах</button>
                <p className="modal-title">📦 Захиалга өгөх</p>
                <p className="sel-label">Хэл сонгох</p>
                <div className="selector">
                  {([["mn","🇲🇳","Монгол хэл"],["en","🇬🇧","English"]] as [Lang,string,string][]).map(([v,icon,name])=>(
                    <button key={v} className={`sel-btn${lang===v?" active":""}`} onClick={()=>setLang(v)}>
                      <span className="sb-icon">{icon}</span><span className="sb-name">{name}</span>
                    </button>
                  ))}
                </div>
                <p className="sel-label">Хувилбар сонгох</p>
                <div className="selector">
                  {([["print","🖨️","Хэвлэмэл",BOOK_PRICE.print],["ebook","📱","E-Book PDF",BOOK_PRICE.ebook]] as [Format,string,string,string][]).map(([v,icon,name,price])=>(
                    <button key={v} className={`sel-btn${format===v?" active":""}`} onClick={()=>setFormat(v as Format)}>
                      <span className="sb-icon">{icon}</span><span className="sb-name">{name}</span><span className="sb-price">{price}</span>
                    </button>
                  ))}
                </div>
                <div className="field">
                  <label>Таны нэр</label>
                  <input type="text" placeholder="Бат-Эрдэнэ" value={custName} onChange={e=>setCustName(e.target.value)} />
                </div>
                {format==="ebook" ? (
                  <div className="field">
                    <label>Email хаяг (PDF илгээх)</label>
                    <input className={emailErr?"err":""} type="email" inputMode="email" placeholder="example@gmail.com"
                      value={email} onChange={e=>{ setEmail(e.target.value); setEmailErr(""); }} />
                    {emailErr && <span className="err-msg">{emailErr}</span>}
                  </div>
                ) : (
                  <div className="field">
                    <label>Хүргэлтийн хаяг</label>
                    <input type="text" placeholder="Дүүрэг, хороо, байр, орц, тоот..." value={address} onChange={e=>setAddress(e.target.value)} />
                  </div>
                )}
                <div className="summary">
                  <p className="sum-title">Захиалгын дэлгэрэнгүй</p>
                  <div className="sum-row"><span>Ном:</span><strong>Classic Piano Book</strong></div>
                  <div className="sum-row"><span>Хэл:</span><strong>{lang==="mn"?"🇲🇳 Монгол":"🇬🇧 English"}</strong></div>
                  <div className="sum-row"><span>Хувилбар:</span><strong>{format==="print"?"🖨️ Хэвлэмэл":"📱 E-Book"}</strong></div>
                  {format==="print" && <div className="sum-row"><span>Хүргэлт:</span><strong style={{color:"#1e8c50"}}>🚚 Үнэгүй (УБ)</strong></div>}
                  {format==="ebook" && email && <div className="sum-row"><span>Email:</span><strong style={{fontSize:12}}>{email}</strong></div>}
                  <div className="sum-total"><span>Нийт дүн:</span><strong>{format==="print"?BOOK_PRICE.print:BOOK_PRICE.ebook}</strong></div>
                </div>
                <button className="btn" onClick={handleForm}
                  disabled={!custName.trim()||(format==="print"&&!address.trim())||(format==="ebook"&&!email.trim())||submitting}>
                  {format==="ebook" ? "Төлбөр рүү үргэлжлүүлэх →" : submitting ? <span className="spinner"/> : "Захиалга илгээх 🎹"}
                </button>
              </>
            )}

            {step==="payment" && (
              <>
                <button className="back-btn" onClick={()=>setStep("form")}>← Буцах</button>
                <p className="modal-title">💳 Төлбөр хийх</p>
                <p className="payment-note">Дараах дансанд <strong>79,900₮</strong> шилжүүлэг хийгээд<br/><strong>утга дээр</strong> утасны дугаар эсвэл email хаягаа бичнэ үү.</p>
                <div className="email-highlight">
                  <p className="eh-label">📧 PDF илгээх email</p>
                  <p className="eh-value">{email}</p>
                </div>
                <div className="bank-card">
                  <p className="bank-card-title">🏦 Дансны мэдээлэл</p>
                  <div className="bank-row"><span className="bank-label">Банк</span><span className="bank-value">{BANK.name}</span></div>
                  <div className="bank-row"><span className="bank-label">Эзэмшигч</span><span className="bank-value">{BANK.owner}</span></div>
                  <p className="bank-label" style={{marginBottom:4}}>Дансны дугаар</p>
                  <p className="bank-account">{BANK.account}</p>
                  <p className="bank-iban">{BANK.iban}</p>
                  <button className={`copy-btn${copied==="account"?" copied":""}`} onClick={()=>copyText(BANK.account,"account")}>
                    {copied==="account" ? "✓ Хуулагдлаа!" : "📋 Дансны дугаар хуулах"}
                  </button>
                  <div className="utga-box" style={{marginTop:12}}>
                    <p className="utga-label">Утга дээр бичих</p>
                    <p className="utga-value">{phone} эсвэл {email}</p>
                    <p className="utga-note">Аль нэгийг нь бичвэл хангалттай</p>
                  </div>
                </div>
                <button className="btn" onClick={submitOrder} disabled={submitting}>
                  {submitting ? <span className="spinner"/> : "Төлбөр хийлээ ✓"}
                </button>
              </>
            )}

            {step==="success" && (
              <>
                <div className="success">
                  <div className="success-icon">{format==="ebook"?"📧":"✅"}</div>
                  <p className="success-title">{format==="ebook" ? "Төлбөр баталгаажуулна!" : "Захиалга амжилттай!"}</p>
                  <p className="success-sub">
                    {format==="ebook"
                      ? <><strong>{email}</strong> хаяг руу<br/>төлбөр батлагдсаны дараа PDF илгээнэ.</>
                      : <>Захиалга хүлээн авлаа.<br/>Удахгүй утсаар холбоо барина.</>}
                  </p>
                  <div className="contact-box">
                    <p className="cb-label">📞 Холбоо барих</p>
                    <p className="cb-phone">{OWNER_PHONE}</p>
                    <p className="cb-note">{format==="ebook" ? "Төлбөрийн асуудлаар утсаар холбоо барина уу" : "Төлбөр болон хүргэлтийн талаар мэдэгдэнэ"}</p>
                  </div>
                </div>
                <button className="btn" onClick={resetAll} style={{marginTop:16}}>Дуусгах ✓</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}