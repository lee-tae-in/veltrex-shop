/* ===== VELTREX — 과제용 축소판 스크립트 ===== */

// ----- 상품 데이터 -----
const PRICE = 89000;
const SIZES = ["S", "M", "L", "XL"];

const COLORS = {
  black:    { en: "Black",    ko: "블랙",   hex: "#16181a", front: "products-027.webp", back: "products-051.webp", badges: ["CORE", "BEST"], soldOut: [] },
  gunmetal: { en: "Gunmetal", ko: "건메탈", hex: "#50565b", front: "products-047.webp", back: "products-052.webp", badges: ["CORE"],         soldOut: [] },
  olive:    { en: "Olive",    ko: "올리브", hex: "#5b6142", front: "products-025.webp", back: "products-053.webp", badges: ["CORE"],         soldOut: ["XL"] },
  stone:    { en: "Stone",    ko: "스톤",   hex: "#c9c3b4", front: "products-026.webp", back: "products-054.webp", badges: ["CORE", "NEW"],  soldOut: [] },
};

const won = (n) => n.toLocaleString("ko-KR") + "원";
const $ = (id) => document.getElementById(id);

// ----- 장바구니 (localStorage 저장) -----
const CART_KEY = "veltrex-cart";

function loadCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
}

let cart = loadCart();

function addToCart(color, size, qty) {
  const found = cart.find((i) => i.color === color && i.size === size);
  if (found) found.qty = Math.min(found.qty + qty, 10);
  else cart.push({ color, size, qty });
  saveCart(cart);
  renderCart();
}

function changeQty(index, diff) {
  cart[index].qty += diff;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  else if (cart[index].qty > 10) cart[index].qty = 10;
  saveCart(cart);
  renderCart();
}

function renderCart() {
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = count * PRICE;
  const shipping = subtotal === 0 || subtotal >= 70000 ? 0 : 3000;

  $("cartCount").textContent = count || "";
  $("drawerCount").textContent = `(${count})`;

  if (cart.length === 0) {
    $("cartList").innerHTML = `<p class="empty">장바구니가 비어 있습니다.</p>`;
    $("cartFoot").innerHTML = `<a href="shop.html" class="btn btn-primary btn-block">SHOP NOW →</a>`;
    return;
  }

  $("cartList").innerHTML = cart.map((item, i) => {
    const c = COLORS[item.color];
    return `
      <div class="cart-item">
        <img src="images/${c.front}" alt="${c.en} 재킷">
        <div>
          <h4>VELTREX Packable Wind Jacket</h4>
          <p class="opt-text">${c.en} (${c.ko}) / ${item.size}</p>
          <div class="qty">
            <button data-i="${i}" data-d="-1" aria-label="수량 줄이기">−</button>
            <span>${item.qty}</span>
            <button data-i="${i}" data-d="1" aria-label="수량 늘리기">+</button>
          </div>
        </div>
        <div class="right">
          <span>${won(PRICE * item.qty)}</span>
          <button class="remove" data-remove="${i}">삭제</button>
        </div>
      </div>`;
  }).join("");

  $("cartFoot").innerHTML = `
    <div class="sum-row"><span>상품 금액</span><span>${won(subtotal)}</span></div>
    <div class="sum-row"><span>배송비</span><span>${shipping ? won(shipping) : "무료"}</span></div>
    <div class="sum-row total-row"><span>TOTAL</span><span>${won(subtotal + shipping)}</span></div>
    <button class="btn btn-primary btn-block" id="checkout" style="margin-top:16px">CHECKOUT</button>`;
}

// 장바구니 내부 버튼 (이벤트 위임)
$("cartList").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.remove !== undefined) {
    cart.splice(Number(btn.dataset.remove), 1);
    saveCart(cart);
    renderCart();
  } else if (btn.dataset.i !== undefined) {
    changeQty(Number(btn.dataset.i), Number(btn.dataset.d));
  }
});

// 결제: CHECKOUT → 확인 단계 → 주문 완료 화면
$("cartFoot").addEventListener("click", (e) => {
  const id = e.target.id;
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = count * PRICE;
  const total = subtotal + (subtotal >= 70000 ? 0 : 3000);

  if (id === "checkout") {
    e.target.outerHTML = `
      <p class="confirm-text">총 <b class="lime">${won(total)}</b>을 주문할까요? <span class="steel">(테스트 주문)</span></p>
      <label class="agree"><input type="checkbox" id="agreeTerms">
        <span><a href="terms.html" target="_blank">이용약관</a>과 <a href="privacy.html" target="_blank">개인정보처리방침</a>, <a href="guide.html#return" target="_blank">교환·환불 안내</a>를 확인했으며 이에 동의합니다. (필수)</span></label>
      <div class="confirm-row">
        <button class="btn btn-ghost" id="checkoutCancel">취소</button>
        <button class="btn btn-primary" id="checkoutOk" disabled>주문하기</button>
      </div>`;
    $("agreeTerms").addEventListener("change", (ev) => { $("checkoutOk").disabled = !ev.target.checked; });
  } else if (id === "checkoutCancel") {
    renderCart();
  } else if (id === "checkoutOk") {
    const orderNo = "VX-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + String(Math.floor(Math.random() * 9000) + 1000);
    const lines = cart.map((item) => {
      const c = COLORS[item.color];
      return `<li><span>${c.en} / ${item.size} × ${item.qty}</span><span>${won(PRICE * item.qty)}</span></li>`;
    }).join("");
    cart = [];
    saveCart(cart);
    renderCart(); // 헤더 개수 초기화
    $("cartList").innerHTML = `
      <div class="order-done">
        <div class="check">✓</div>
        <p class="label lime">ORDER COMPLETE</p>
        <h3 class="display">THANK YOU.</h3>
        <p class="order-no">주문번호 ${orderNo}</p>
        <ul class="order-lines">${lines}<li><span>결제 금액</span><span class="lime">${won(total)}</span></li></ul>
        <p class="note">데모 주문입니다. 실제 결제·배송은 이루어지지 않습니다.</p>
      </div>`;
    $("cartFoot").innerHTML = `<button class="btn btn-primary btn-block" id="keepShopping">CONTINUE SHOPPING</button>`;
  } else if (id === "keepShopping") {
    closeCart();
    renderCart();
  }
});

// 드로어 열기 / 닫기
function openCart() { renderCart(); document.body.classList.add("cart-open"); }
function closeCart() { document.body.classList.remove("cart-open"); }
$("cartOpen").addEventListener("click", openCart);
$("cartClose").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCart(); toggleMenu(false); } });

// 모바일 메뉴
function toggleMenu(open) {
  document.body.classList.toggle("menu-open", open);
  $("menuBtn").setAttribute("aria-expanded", String(open));
  $("menuBtn").setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
}
$("menuBtn").addEventListener("click", () => toggleMenu(!document.body.classList.contains("menu-open")));
document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

// 토스트 알림
let toastTimer;
function showToast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

// ----- 상품 카드 그리드 -----
function renderGrid(exclude) {
  const grid = $("productGrid");
  if (!grid) return;
  grid.innerHTML = Object.entries(COLORS)
    .filter(([key]) => key !== exclude)
    .map(([key, c]) => `
      <a href="shop.html?color=${key}" class="card reveal">
        <div class="card-img">
          <div class="badges">${c.badges.map((b) => `<span class="badge label ${b === "BEST" || b === "NEW" ? "hot" : ""}">${b}</span>`).join("")}</div>
          <img class="front" src="images/${c.front}" alt="${c.en} 패커블 윈드 재킷 정면">
          <img class="back" src="images/${c.back}" alt="${c.en} 패커블 윈드 재킷 후면">
        </div>
        <div class="card-info">
          <p class="label steel">${c.en}</p>
          <h3>VELTREX Packable Wind Jacket</h3>
          <div class="meta">
            <span>${won(PRICE)}</span>
            <span class="steel"><i class="swatch" style="background:${c.hex}"></i>${c.ko}${c.soldOut.length ? " · " + c.soldOut.join(",") + " 품절" : ""}</span>
          </div>
        </div>
      </a>`)
    .join("");
}

// ----- 구매 페이지 -----
function initShop() {
  if (!$("addCart")) return;

  const param = new URLSearchParams(location.search).get("color");
  let color = COLORS[param] ? param : "black";
  let size = null;
  let qty = 1;
  let imgIndex = 0;

  const gallery = () => {
    const c = COLORS[color];
    return [
      { src: c.front, label: "FRONT", contain: false },
      { src: c.back, label: "BACK", contain: true },
      // 디테일·파우치 사진은 한 컬러로만 촬영됨 → 다른 컬러 선택 시 안내 문구 표시
      { src: "products-019.webp", label: "DETAIL", contain: false, shotIn: "black" },
      { src: "products-044.webp", label: "POUCH", contain: false, shotIn: "gunmetal" },
    ];
  };

  function showImage(i) {
    imgIndex = i;
    const list = gallery();
    const img = $("mainImg");
    img.src = "images/" + list[i].src;
    img.alt = `${COLORS[color].en} 재킷 ${list[i].label}`;
    img.classList.toggle("contain", list[i].contain);
    const shot = list[i].shotIn;
    $("imgCount").innerHTML = `${i + 1} / ${list.length} · ${list[i].label}` +
      (shot && shot !== color ? ` <span class="shot-note">— ${COLORS[shot].en.toUpperCase()} 컬러로 촬영한 디테일</span>` : "");
    document.querySelectorAll("#thumbs button").forEach((b, n) => b.classList.toggle("on", n === i));
  }

  function render() {
    const c = COLORS[color];
    document.title = `${c.en} — VELTREX Packable Wind Jacket`;
    $("crumbColor").textContent = c.en.toUpperCase();
    $("colorKo").textContent = c.ko;
    $("colorEn").textContent = c.en;
    $("badgeText").textContent = c.badges.join(" · ");
    $("detailLink").href = "detail.html?color=" + color;

    // 썸네일
    $("thumbs").innerHTML = gallery()
      .map((g, i) => `<button data-i="${i}" aria-label="${g.label} 보기"><img src="images/${g.src}" alt=""></button>`)
      .join("");
    showImage(0);

    // 컬러 버튼
    $("colors").innerHTML = Object.entries(COLORS)
      .map(([key, v]) => `
        <button class="color-btn ${key === color ? "on" : ""}" data-color="${key}">
          <span class="swatch" style="background:${v.hex}"></span>
          <span class="label">${v.en}</span><small>${v.ko}</small>
        </button>`)
      .join("");

    // 사이즈 버튼 (품절 사이즈 비활성화)
    if (c.soldOut.includes(size)) size = null;
    $("sizes").innerHTML = SIZES
      .map((s) => `<button class="size-btn ${s === size ? "on" : ""}" data-size="${s}" ${c.soldOut.includes(s) ? "disabled" : ""}>${s}</button>`)
      .join("");
    $("sizeInfo").textContent = c.soldOut.length ? c.soldOut.join(", ") + " 품절" : "";

    renderGrid(color);
    observeReveal();
  }

  function updateTotal() {
    $("qtyNum").textContent = qty;
    $("lineTotal").textContent = won(PRICE * qty);
  }

  $("thumbs").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) showImage(Number(b.dataset.i));
  });

  $("colors").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    color = b.dataset.color;
    history.replaceState(null, "", "?color=" + color);
    render();
  });

  $("sizes").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    size = b.dataset.size;
    $("msg").textContent = "";
    document.querySelectorAll(".size-btn").forEach((x) => x.classList.toggle("on", x === b));
  });

  $("qtyMinus").addEventListener("click", () => { if (qty > 1) { qty--; updateTotal(); } });
  $("qtyPlus").addEventListener("click", () => { if (qty < 10) { qty++; updateTotal(); } });

  $("addCart").addEventListener("click", () => {
    if (!size) {
      $("msg").textContent = "사이즈를 선택해 주세요.";
      return;
    }
    addToCart(color, size, qty);
    showToast(`${COLORS[color].en} / ${size} × ${qty} 담았습니다`);
    qty = 1;
    updateTotal();
    openCart();
  });

  render();
}

// ----- 상세 페이지 하단 구매 바 -----
function initDetail() {
  const param = new URLSearchParams(location.search).get("color");
  let qty = 1;

  $("barColor").innerHTML = Object.entries(COLORS)
    .map(([key, c]) => `<option value="${key}" ${key === param ? "selected" : ""}>${c.en} (${c.ko})</option>`)
    .join("");

  function renderSizes() {
    const c = COLORS[$("barColor").value];
    $("barSize").innerHTML = `<option value="">SIZE 선택</option>` + SIZES
      .map((s) => `<option value="${s}" ${c.soldOut.includes(s) ? "disabled" : ""}>${s}${c.soldOut.includes(s) ? " (품절)" : ""}</option>`)
      .join("");
    $("backShop").href = "shop.html?color=" + $("barColor").value;
  }

  function updateTotal() {
    $("barQty").textContent = qty;
    $("barTotal").textContent = won(PRICE * qty);
  }

  $("barColor").addEventListener("change", renderSizes);
  $("barMinus").addEventListener("click", () => { if (qty > 1) { qty--; updateTotal(); } });
  $("barPlus").addEventListener("click", () => { if (qty < 10) { qty++; updateTotal(); } });

  $("barAdd").addEventListener("click", () => {
    const color = $("barColor").value;
    const size = $("barSize").value;
    if (!size) {
      showToast("사이즈를 선택해 주세요");
      $("barSize").focus();
      return;
    }
    addToCart(color, size, qty);
    showToast(`${COLORS[color].en} / ${size} × ${qty} 담았습니다`);
    qty = 1;
    updateTotal();
    openCart();
  });

  renderSizes();
}

// ----- 헤더 스크롤 효과 (메인) -----
const header = $("header");
if (!header.classList.contains("scrolled")) {
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// ----- 스크롤 등장 애니메이션 -----
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 })
  : null;

function observeReveal() {
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
    if (io) io.observe(el); else el.classList.add("in");
  });
}

// ----- 프로모션 영상: 화면에서 벗어나면 일시정지, 다시 보이면 재생 -----
const promoFrame = $("promoFrame");
if (promoFrame && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    promoFrame.contentWindow?.postMessage(entry.isIntersecting ? "promo:play" : "promo:pause", "*");
  }, { threshold: 0.25 }).observe(promoFrame);
}

// 영상 소리: 브라우저가 소리 자동재생을 막았을 때, 메인 페이지 어디든 처음 클릭/키 입력하면 소리 켜기
if (promoFrame) {
  const unmute = () => promoFrame.contentWindow?.postMessage("promo:unmute", "*");
  ["pointerdown", "keydown"].forEach((type) => addEventListener(type, unmute, { once: true }));
}

// ----- 문의 양식 (데모: 전송·저장하지 않음) -----
const contactForm = $("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!$("contactMsg").value.trim()) { $("contactMsg").focus(); return; }
    showToast(`[${$("contactType").value}] 문의가 접수되었습니다 (데모)`);
    contactForm.reset();
  });
}

// ----- 시작 -----
renderCart();
if ($("addCart")) initShop();
else if ($("barAdd")) initDetail();
else { renderGrid(); observeReveal(); }
