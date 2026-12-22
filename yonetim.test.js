import test from "node:test";
import assert from "node:assert/strict";
import { hataGoster } from "./src/ekran.js";
import { yonetimBaslat, yonetimYenile } from "./src/yonetim.js";

// Yalnızca modüllerin olay ve DOM mantığını test eden küçük test nesneleri.
// Bunlar gerçek tarayıcı veya Express entegrasyon testi değildir.
class Dugum {
  constructor(tag = "div") {
    this.tag = tag; this.textContent = ""; this.children = []; this.events = {};
    this.dataset = {}; this.value = ""; this.checked = false; this.disabled = false;
    const siniflar = new Set();
    this.classList = { add: s => siniflar.add(s), remove: s => siniflar.delete(s), toggle: (s,v) => v ? siniflar.add(s) : siniflar.delete(s) };
  }
  append(...dugumler) { this.children.push(...dugumler); }
  replaceChildren(...dugumler) { this.children = dugumler; }
  addEventListener(tur, fn) { this.events[tur] = fn; }
  querySelectorAll(selector) { return this.children.flatMap(c => [ ...(selector === c.tag ? [c] : []), ...c.querySelectorAll(selector)]); }
  scrollIntoView() {}
  reset() {}
  tetikle(tur = "click") { if (!this.disabled) return this.events[tur]?.({ preventDefault() {} }); }
}
const metinler = d => [d.textContent, ...d.children.flatMap(metinler)];
function sahteBelge(t) {
  const alanlar = new Map();
  const sec = id => {
    if (!alanlar.has(id)) alanlar.set(id, new Dugum());
    return alanlar.get(id);
  };
  const eski = globalThis.document;
  globalThis.document = { createElement: tag => new Dugum(tag), getElementById: sec };
  t.after(() => { if (eski === undefined) delete globalThis.document; else globalThis.document = eski; });
  return sec;
}

test("okuma hatasındaki tekrar dene düğmesi yalnızca tıklamayla çalışır", async t => {
  sahteBelge(t);
  const alan = new Dugum(); let cagrilar = 0;
  hataGoster(alan, new Error("offline"), () => cagrilar++);
  assert.equal(cagrilar, 0);
  assert.ok(metinler(alan).includes("Tekrar dene"));
  await alan.querySelectorAll("button")[0].tetikle(); assert.equal(cagrilar, 1);
});

test("yazma hatası ayrıntıları gösterir, kendiliğinden tekrar yazma düğmesi eklemez", t => {
  sahteBelge(t);
  const alan = new Dugum(); const hata = Object.assign(new Error("Geçersiz"), { durumKodu: 400, ayrintilar: ["<img src=x>", "Fiyat"] });
  hataGoster(alan, hata);
  assert.deepEqual(alan.querySelectorAll("button"), []);
  assert.ok(metinler(alan).includes("<img src=x>"));
  assert.equal(alan.querySelectorAll("img").length, 0);
});

test("yönetim okuma alanları başarısız isteği ayrı ayrı elle yeniler", async t => {
  const sec = sahteBelge(t);
  const urun = { id: 1, ad: "Çay", kategori: "kahve", fiyat: 30, aciklama: "", vejetaryen: true, stokta: true };
  const ist = { urunSayisi: 1, ortalamaFiyat: 30, stoktaOlmayan: 0, kategoriler: { kahve: 1, "soguk-icecek": 0, tatli: 0, atistirmalik: 0 } };
  let basarisiz = true, istek = 0;
  t.mock.method(globalThis, "fetch", async url => {
    istek++;
    if (basarisiz) throw new Error("offline");
    const veri = url.endsWith("/istatistik") ? ist : url.endsWith("/siparisler") ? [] : [urun];
    return new Response(JSON.stringify(veri));
  });
  await yonetimYenile(); assert.equal(istek, 3);
  const alanlar = ["istatistikler", "yonetimUrunler", "siparisPanel"];
  for (const id of alanlar) assert.ok(metinler(sec(id)).includes("Tekrar dene"));
  basarisiz = false;
  for (const id of alanlar) {
    await sec(id).querySelectorAll("button")[0].tetikle();
    assert.ok(!metinler(sec(id)).includes("Tekrar dene"));
  }
  assert.equal(istek, 6);
  assert.equal(sec("istatistikler").children.length, 7);
  assert.ok(metinler(sec("yonetimUrunler")).includes("Çay"));
  assert.ok(metinler(sec("siparisPanel")).includes("Henüz sipariş yok."));
});

test("ürün kaydı sürerken form kilitlenir ve hata sonrası girişler korunur", async t => {
  const sec = sahteBelge(t);
  const ids = ["urunAd", "urunKategori", "urunFiyat", "urunAciklama", "urunVejetaryen", "urunStokta", "urunKaydet", "urunVazgec"];
  sec("urunForm").elements = ids.map(sec);
  sec("urunAd").value = "X"; sec("urunKategori").value = "kahve"; sec("urunFiyat").value = "85";
  sec("urunStokta").checked = true;
  let istek = 0, cevapVer;
  t.mock.method(globalThis, "fetch", async (url, ayarlar) => {
    istek++; assert.equal(ayarlar.method, "POST");
    return new Promise(resolve => { cevapVer = resolve; });
  });
  yonetimBaslat();
  const bekle = sec("urunForm").tetikle("submit");
  assert.ok(sec("urunForm").elements.every(e => e.disabled));
  await sec("urunForm").tetikle("submit"); assert.equal(istek, 1);
  cevapVer(new Response(JSON.stringify({ hata: "Geçersiz", ayrintilar: ["Ürün adı"] }), { status: 400 }));
  await bekle;
  assert.ok(sec("urunForm").elements.every(e => !e.disabled));
  assert.equal(sec("urunAd").value, "X");
  assert.ok(metinler(sec("urunFormMesaj")).includes("Ürün adı"));
  assert.equal(istek, 1);
});
