import { KATEGORILER } from "./config.js";
import { urunleriGetir, istatistikGetir, urunEkle, urunGuncelle, urunSil,
  siparisleriGetir, siparisGuncelle, siparisSil } from "./api.js";
import { sec, eleman, buton, durumGoster, hataGoster, siparisCiz, seciliYap } from "./ekran.js";
let duzenlenenId = null, durum = "", siparisIstekNo = 0;
let urunIstekNo = 0, istatistikIstekNo = 0;
let kaydediliyor = false;

async function istatistikYukle() {
  const no = ++istatistikIstekNo;
  const alan = sec("istatistikler");
  durumGoster(alan, "Yükleniyor...");
  try {
    const veri = await istatistikGetir();
    if (no !== istatistikIstekNo) return;
    const bilgiler = [["Ürün sayısı", veri.urunSayisi], ["Ortalama fiyat", veri.ortalamaFiyat + " TL"],
      ["Tükenen", veri.stoktaOlmayan], ...Object.entries(KATEGORILER).map(([id, ad]) => [ad, veri.kategoriler[id]])];
    alan.replaceChildren();
    for (const [ad, deger] of bilgiler) {
      const kart = eleman("article", "", "stat");
      kart.append(eleman("span", ad, "muted"), eleman("strong", String(deger)));
      alan.append(kart);
    }
  } catch (hata) { if (no === istatistikIstekNo) hataGoster(alan, hata, istatistikYukle); }
}
function formSifirla() {
  duzenlenenId = null;
  sec("urunForm").reset();
  sec("urunFormBaslik").textContent = "Yeni ürün ekle";
  sec("urunKaydet").textContent = "Ekle";
  sec("urunVazgec").classList.add("gizli");
}
function duzenle(u) {
  if (kaydediliyor) return;
  duzenlenenId = u.id;
  sec("urunFormBaslik").textContent = "Ürün düzenle #" + u.id;
  sec("urunAd").value = u.ad;
  sec("urunKategori").value = u.kategori;
  sec("urunFiyat").value = u.fiyat;
  sec("urunAciklama").value = u.aciklama;
  sec("urunVejetaryen").checked = u.vejetaryen;
  sec("urunStokta").checked = u.stokta;
  sec("urunKaydet").textContent = "Güncelle";
  sec("urunVazgec").classList.remove("gizli");
  sec("urunFormMesaj").replaceChildren();
  sec("urunFormBaslik").scrollIntoView({ block: "nearest" });
}
async function urunListesiYukle() {
  const no = ++urunIstekNo;
  const alan = sec("yonetimUrunler"), yenile = sec("urunYenile");
  yenile.disabled = true;
  durumGoster(alan, "Yükleniyor...");
  try {
    const urunler = await urunleriGetir();
    if (no !== urunIstekNo) return;
    alan.replaceChildren();
    if (!urunler.length) return durumGoster(alan, "Henüz ürün yok.");
    for (const u of urunler) {
      const satir = eleman("article", "", "admin-product");
      const bilgi = eleman("div");
      bilgi.append(eleman("strong", u.ad), eleman("p", KATEGORILER[u.kategori] + " · " + u.fiyat + " TL", "muted"));
      const islemler = eleman("div", "", "horizontal");
      const sil = buton("Sil", async () => {
        if (kaydediliyor || !confirm(u.ad + " silinsin mi?")) return;
        sil.disabled = true;
        try {
          await urunSil(u.id);
          if (duzenlenenId === u.id) formSifirla();
          durumGoster(sec("yonetimUrunMesaj"), "Ürün silindi.", "success");
          await Promise.all([urunListesiYukle(), istatistikYukle()]);
        } catch (hata) { hataGoster(sec("yonetimUrunMesaj"), hata); }
        finally { sil.disabled = false; }
      }, "danger-link");
      islemler.append(buton("Düzenle", () => duzenle(u), "secondary"), sil);
      satir.append(bilgi, eleman("span", u.stokta ? "Stokta" : "Tükendi", "tag " + (u.stokta ? "green" : "red")), islemler);
      alan.append(satir);
    }
  } catch (hata) { if (no === urunIstekNo) hataGoster(alan, hata, urunListesiYukle); }
  finally { if (no === urunIstekNo) yenile.disabled = false; }
}
async function siparisPanelYukle() {
  const no = ++siparisIstekNo;
  const alan = sec("siparisPanel"), yenile = sec("siparisYenile");
  const filtreler = sec("durumFiltre").querySelectorAll("button");
  yenile.disabled = true;
  for (const b of filtreler) b.disabled = true;
  durumGoster(alan, "Yükleniyor...");
  try {
    const siparisler = await siparisleriGetir(durum);
    if (no !== siparisIstekNo) return;
    alan.replaceChildren();
    if (!siparisler.length) return durumGoster(alan, "Henüz sipariş yok.");
    for (const s of siparisler) {
      const kart = siparisCiz(s), islemler = eleman("div", "", "horizontal");
      const islemYap = async (islem, metin) => {
        const dugmeler = [...islemler.querySelectorAll("button")];
        if (dugmeler.some(d => d.disabled)) return;
        for (const d of dugmeler) d.disabled = true;
        try {
          await islem();
          durumGoster(sec("siparisPanelMesaj"), metin, "success");
          await siparisPanelYukle();
        } catch (hata) { hataGoster(sec("siparisPanelMesaj"), hata); }
        finally { for (const d of dugmeler) d.disabled = false; }
      };
      if (s.durum !== "teslim-edildi") {
        const sonraki = s.durum === "hazirlaniyor" ? "hazir" : "teslim-edildi";
        const b = buton(sonraki === "hazir" ? "Hazır" : "Teslim edildi",
          () => islemYap(() => siparisGuncelle(s.id, sonraki), "Sipariş durumu güncellendi."));
        islemler.append(b);
      }
      if (s.durum === "hazirlaniyor") {
        const b = buton("İptal et", () => {
          if (confirm("Sipariş iptal edilsin mi?")) islemYap(() => siparisSil(s.id), "Sipariş iptal edildi.");
        }, "danger-link");
        islemler.append(b);
      }
      kart.append(islemler);
      alan.append(kart);
    }
  } catch (hata) { if (no === siparisIstekNo) hataGoster(alan, hata, siparisPanelYukle); }
  finally {
    if (no === siparisIstekNo) {
      yenile.disabled = false;
      for (const b of filtreler) b.disabled = false;
    }
  }
}
export function yonetimYenile() { return Promise.all([istatistikYukle(), urunListesiYukle(), siparisPanelYukle()]); }
export function yonetimBaslat() {
  for (const [id, ad] of Object.entries(KATEGORILER)) {
    const secenek = eleman("option", ad);
    secenek.value = id;
    sec("urunKategori").append(secenek);
  }
  sec("urunVazgec").addEventListener("click", () => { formSifirla(); sec("urunFormMesaj").replaceChildren(); });
  sec("urunYenile").addEventListener("click", () => Promise.all([urunListesiYukle(), istatistikYukle()]));
  sec("urunForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (kaydediliyor) return;
    const alan = sec("urunFormMesaj");
    const id = duzenlenenId;
    const govde = { ad: sec("urunAd").value, kategori: sec("urunKategori").value, fiyat: Number(sec("urunFiyat").value),
      aciklama: sec("urunAciklama").value, vejetaryen: sec("urunVejetaryen").checked, stokta: sec("urunStokta").checked };
    kaydediliyor = true;
    const formElemanlari = [...sec("urunForm").elements];
    for (const alan of formElemanlari) alan.disabled = true;
    durumGoster(alan, "Yükleniyor...");
    try {
      if (id === null) await urunEkle(govde);
      else await urunGuncelle(id, govde);
      formSifirla();
      durumGoster(alan, "Ürün kaydedildi.", "success");
      await Promise.all([urunListesiYukle(), istatistikYukle()]);
    } catch (hata) { hataGoster(alan, hata); }
    finally {
      kaydediliyor = false;
      for (const alan of formElemanlari) alan.disabled = false;
    }
  });
  for (const b of sec("durumFiltre").querySelectorAll("button")) b.addEventListener("click", () => {
    durum = b.dataset.durum; seciliYap(sec("durumFiltre"), b); siparisPanelYukle();
  });
  sec("siparisYenile").addEventListener("click", siparisPanelYukle);
}
