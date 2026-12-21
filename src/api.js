import { API_ADRESI } from "./config.js";

export function yolOlustur(yol, secimler = {}) {
  const parametreler = new URLSearchParams();
  for (const [anahtar, deger] of Object.entries(secimler))
    if (deger !== "" && deger !== false && deger != null) parametreler.append(anahtar, deger);
  return yol + (parametreler.size ? "?" + parametreler.toString() : "");
}

export async function istekGonder(yol, yontem = "GET", govde) {
  const ayarlar = { method: yontem };
  if (govde !== undefined) {
    ayarlar.headers = { "Content-Type": "application/json" };
    ayarlar.body = JSON.stringify(govde);
  }
  const cevap = await fetch(API_ADRESI + yol, ayarlar);
  if (cevap.status === 204) return null;
  let veri;
  try { veri = await cevap.json(); } catch {
    const hata = new Error("Sunucu beklenen JSON yanıtını döndürmedi.");
    hata.durumKodu = cevap.status;
    throw hata;
  }
  if (!cevap.ok) {
    const hata = new Error(veri?.hata || "İstek tamamlanamadı.");
    hata.durumKodu = cevap.status;
    hata.ayrintilar = veri?.ayrintilar || [];
    throw hata;
  }
  return veri;
}
export const urunleriGetir = secimler => istekGonder(yolOlustur("/api/urunler", secimler));
export const istatistikGetir = () => istekGonder("/api/urunler/istatistik");
export const urunEkle = govde => istekGonder("/api/urunler", "POST", govde);
export const urunGuncelle = (id, govde) => istekGonder("/api/urunler/" + id, "PUT", govde);
export const urunSil = id => istekGonder("/api/urunler/" + id, "DELETE");
export const siparisleriGetir = durum => istekGonder(yolOlustur("/api/siparisler", { durum }));
export const siparisGetir = id => istekGonder("/api/siparisler/" + encodeURIComponent(id || "gecersiz"));
export const siparisEkle = govde => istekGonder("/api/siparisler", "POST", govde);
export const siparisGuncelle = (id, durum) => istekGonder("/api/siparisler/" + id, "PUT", { durum });
export const siparisSil = id => istekGonder("/api/siparisler/" + id, "DELETE");
