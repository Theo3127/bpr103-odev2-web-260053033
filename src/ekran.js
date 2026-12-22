import { KATEGORILER, DURUMLAR } from "./config.js";

export const sec = id => document.getElementById(id);
export function eleman(etiket, metin = "", sinif = "") {
  const e = document.createElement(etiket);
  e.textContent = metin;
  if (sinif) e.className = sinif;
  return e;
}
export function buton(metin, islem, sinif = "", pasif = false) {
  const b = eleman("button", metin, sinif);
  b.type = "button";
  b.disabled = pasif;
  b.addEventListener("click", islem);
  return b;
}
export function durumGoster(alan, metin, sinif = "notice") {
  alan.replaceChildren(eleman("p", metin, sinif));
}
export function hataGoster(alan, hata, tekrarDene) {
  const kutu = eleman("div", "", "error");
  kutu.append(eleman("strong", hata.durumKodu ? hata.message : "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin."));
  if (hata.ayrintilar?.length) {
    const liste = eleman("ul");
    for (const ayrinti of hata.ayrintilar) liste.append(eleman("li", ayrinti));
    kutu.append(liste);
  }
  if (tekrarDene) kutu.append(buton("Tekrar dene", tekrarDene, "secondary retry"));
  alan.replaceChildren(kutu);
}
const sayi = n => n.toFixed(2).replace(".", ",");
export function fiyatYaz(fiyat, kur) {
  return fiyat + " TL" + (kur ? " · ≈ " + sayi(fiyat * kur.rates.EUR) + " € · ≈ " + sayi(fiyat * kur.rates.USD) + " $" : "");
}
export function menuCiz(alan, urunler, kur, ekle) {
  alan.replaceChildren();
  if (!urunler.length) return durumGoster(alan, "Aradığınız özelliklerde ürün bulunamadı.");
  for (const u of urunler) {
    const kart = eleman("article", "", "product" + (u.stokta ? "" : " tukendi"));
    const rozetler = eleman("div", "", "product-tags");
    rozetler.append(eleman("span", KATEGORILER[u.kategori], "tag"));
    if (u.vejetaryen) rozetler.append(eleman("span", "Vejetaryen", "tag green"));
    if (!u.stokta) rozetler.append(eleman("span", "Tükendi", "tag red"));
    const ekleButonu = buton(u.stokta ? "Sepete ekle +" : "Tükendi", () => ekle(u.id), "wide", !u.stokta);
    if (u.stokta) ekleButonu.dataset.sepetEkle = "true";
    kart.append(rozetler, eleman("h3", u.ad), eleman("p", u.aciklama, "muted"),
      eleman("p", fiyatYaz(u.fiyat, kur), "price"),
      ekleButonu);
    alan.append(kart);
  }
}
export function siparisCiz(s, baslik = "") {
  const kart = eleman("article", "", "order-card");
  const ust = eleman("div", "", "section-title");
  ust.append(eleman("h3", baslik || "Sipariş #" + s.id), eleman("span", DURUMLAR[s.durum], "status " + s.durum));
  const liste = eleman("ul", "", "order-items");
  for (const k of s.kalemler) liste.append(eleman("li", k.ad + " × " + k.adet + " — " + k.araToplam + " TL"));
  kart.append(ust, eleman("p", "Masa " + s.masaNo + " · " + new Date(s.olusturmaTarihi).toLocaleString("tr-TR"), "muted"),
    liste, eleman("strong", "Toplam: " + s.toplam + " TL"));
  return kart;
}
export function seciliYap(alan, secilen) {
  for (const b of alan.querySelectorAll("button")) b.classList.toggle("secili", b === secilen);
}
