import confetti from "canvas-confetti";
import { sepetOlustur } from "./sepet.js";
import { KATEGORILER } from "./config.js";
import { urunleriGetir, yolOlustur, siparisEkle, siparisGetir } from "./api.js";
import { dovizGetir } from "./doviz.js";
import { sec, eleman, buton, durumGoster, hataGoster, menuCiz, siparisCiz, seciliYap } from "./ekran.js";

let tumUrunler = [], kur = null, kategori = "", sirala = "", aranan = "";
let istekNo = 0;
let enFazlaFiyat = "";
let ilkSepet = [];
try { ilkSepet = JSON.parse(localStorage.getItem("odev2-sepet") || "[]"); } catch { /* Bozuk kayıt boş sepet olarak açılır. */ }
const sepet = sepetOlustur(ilkSepet);
function sepetKaydet() {
  try { localStorage.setItem("odev2-sepet", JSON.stringify(sepet.anlik())); } catch { /* Sepet bellekte çalışmaya devam eder. */ }
  sepetCiz();
}
function ekle(id) {
  if (sepet.kilitli()) return;
  sepet.ekle(id);
  sepetKaydet();
}
function sepetKilitGoster() {
  const kilitli = sepet.kilitli();
  sec("siparisGonder").disabled = kilitli;
  sec("masaNo").disabled = kilitli;
  for (const b of sec("menu").querySelectorAll("button[data-sepet-ekle]")) b.disabled = kilitli;
  sepetCiz();
}
function sepetCiz() {
  const alan = sec("sepet");
  alan.replaceChildren();
  let toplam = 0, adet = 0;
  const kalemler = sepet.anlik();
  const kilitli = sepet.kilitli();
  if (!kalemler.length) alan.append(eleman("p", "Sepetiniz henüz boş.", "muted"));
  for (const k of kalemler) {
    const urun = tumUrunler.find(u => u.id === k.urunId);
    const satir = eleman("div", "", "cart-line");
    const kontroller = eleman("div", "", "horizontal");
    const azalt = () => { sepet.azalt(k.urunId); sepetKaydet(); };
    kontroller.append(buton("−", azalt, "secondary", kilitli), eleman("span", String(k.adet)),
      buton("+", () => ekle(k.urunId), "secondary", kilitli || k.adet >= 10),
      buton("Çıkar", () => { sepet.cikar(k.urunId); sepetKaydet(); }, "danger-link", kilitli));
    satir.append(eleman("strong", urun?.ad || "Ürün #" + k.urunId),
      eleman("p", urun ? (urun.fiyat * k.adet) + " TL" : "Güncel fiyat alınamadı.", "muted"), kontroller);
    alan.append(satir);
    toplam += (urun?.fiyat || 0) * k.adet;
    adet += k.adet;
  }
  sec("sepetToplam").textContent = toplam + " TL";
  sec("sepetAdet").textContent = adet;
}
function secimler() {
  return { kategori, ara: aranan, vejetaryen: sec("vejetaryen").checked, stokta: sec("stokta").checked, enFazlaFiyat, sirala };
}
function filtreAktif(aktif) {
  for (const b of document.querySelectorAll("#kategoriler button, #siralamalar button, #aramaForm button, #enFazlaFiyat, #vejetaryen, #stokta")) b.disabled = !aktif;
}
async function menuYukle(ilk = false) {
  const no = ++istekNo;
  const alan = sec("menu");
  const filtreler = secimler();
  const filtreVar = Object.values(filtreler).some(Boolean);
  sec("istekYolu").textContent = "İstek: " + yolOlustur("/api/urunler", filtreler);
  sec("urunAdet").textContent = "";
  durumGoster(alan, "Yükleniyor...");
  filtreAktif(false);
  try {
    let urunler;
    if (ilk) {
      const [liste, doviz] = await Promise.all([urunleriGetir(), dovizGetir()]);
      if (no !== istekNo) return;
      tumUrunler = liste;
      kur = doviz;
      sec("dovizBilgi").textContent = kur ? "Döviz kuru tarihi: " + kur.date + " · Fiyatlar yaklaşık." : "Döviz kurları şu an alınamıyor.";
      sepetCiz();
      urunler = filtreVar ? await urunleriGetir(filtreler) : liste;
    } else urunler = await urunleriGetir(filtreler);
    if (no !== istekNo) return;
    sec("urunAdet").textContent = urunler.length + " ürün";
    menuCiz(alan, urunler, kur, ekle);
    sepetKilitGoster();
  } catch (hata) {
    if (no === istekNo) hataGoster(alan, hata, () => menuYukle(true));
  } finally {
    if (no === istekNo) filtreAktif(true);
  }
}

export function musteriYenile() { return menuYukle(true); }

export function musteriBaslat() {
  const alan = sec("kategoriler");
  for (const [deger, ad] of [["", "Tümü"], ...Object.entries(KATEGORILER)]) {
    const b = buton(ad, () => { kategori = deger; seciliYap(alan, b); menuYukle(); }, "chip" + (deger ? "" : " secili"));
    alan.append(b);
  }
  for (const b of sec("siralamalar").querySelectorAll("button")) b.addEventListener("click", () => {
    sirala = b.dataset.sirala; seciliYap(sec("siralamalar"), b); menuYukle();
  });
  sec("aramaForm").addEventListener("submit", e => { e.preventDefault(); aranan = sec("arama").value.trim(); enFazlaFiyat = sec("enFazlaFiyat").value; menuYukle(); });
  sec("enFazlaFiyat").addEventListener("change", () => {
    if (!sec("enFazlaFiyat").reportValidity()) return;
    enFazlaFiyat = sec("enFazlaFiyat").value;
    menuYukle();
  });
  for (const id of ["vejetaryen", "stokta"]) sec(id).addEventListener("change", () => menuYukle());
  try { sec("takipNo").value = localStorage.getItem("odev2-sonSiparis") || ""; } catch { /* Depolama kapalı olabilir. */ }
  sepetCiz();
  sec("siparisForm").addEventListener("submit", async e => {
    e.preventDefault();
    const alan = sec("siparisSonuc");
    const kalemler = sepet.siparisBaslat();
    if (kalemler === null) return;
    const masaNo = Number(sec("masaNo").value);
    let basarili = false;
    sepetKilitGoster(); durumGoster(alan, "Yükleniyor...");
    try {
      const siparis = await siparisEkle({ masaNo, kalemler });
      basarili = true;
      try { localStorage.setItem("odev2-sonSiparis", siparis.id); } catch { /* Takip numarası ekranda kalır. */ }
      sec("takipNo").value = siparis.id;
      alan.replaceChildren(eleman("p", "Siparişiniz alındı!", "success"), siparisCiz(siparis));
      confetti({ particleCount: 65, spread: 70, origin: { y: .7 }, disableForReducedMotion: true });
    } catch (hata) { hataGoster(alan, hata); }
    finally { sepet.siparisBitir(basarili); sepetKaydet(); sepetKilitGoster(); }
  });
  sec("takipForm").addEventListener("submit", async e => {
    e.preventDefault();
    const alan = sec("takipSonuc"), b = sec("takipSorgula");
    b.disabled = true; durumGoster(alan, "Yükleniyor...");
    try { alan.replaceChildren(siparisCiz(await siparisGetir(sec("takipNo").value))); }
    catch (hata) { hataGoster(alan, hata); }
    finally { b.disabled = false; }
  });
}
