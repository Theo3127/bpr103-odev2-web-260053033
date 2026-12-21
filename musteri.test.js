import test from "node:test";
import assert from "node:assert/strict";
import { sepetOlustur } from "./src/sepet.js";
import { yolOlustur, urunleriGetir, siparisEkle } from "./src/api.js";
import { dovizGetir } from "./src/doviz.js";

test("fiyat filtresi URL'de diğer filtrelerle birlikte gönderilir", () => {
  const yol = yolOlustur("/api/urunler", { ara: "Türk kahvesi", enFazlaFiyat: 0, stokta: true, vejetaryen: false });
  const u = new URL(yol, "http://localhost:3000");
  assert.equal(u.searchParams.get("ara"), "Türk kahvesi");
  assert.equal(u.searchParams.get("enFazlaFiyat"), "0");
  assert.equal(u.searchParams.get("stokta"), "true");
  assert.equal(u.searchParams.has("vejetaryen"), false);
});
test("boş fiyat sınırı sorgudan çıkarılır", () => assert.equal(yolOlustur("/api/urunler", { enFazlaFiyat: "" }), "/api/urunler"));
test("sipariş beklerken ekle, azalt, çıkar ve ikinci gönderim engellenir", () => {
  const s = sepetOlustur([{ urunId: 1, adet: 2 }]);
  const kalemler = s.siparisBaslat();
  s.ekle(2); s.azalt(1); s.cikar(1);
  assert.deepEqual(s.anlik(), kalemler);
  assert.equal(s.siparisBaslat(), null);
  s.siparisBitir(false);
  s.ekle(2);
  assert.deepEqual(s.anlik(), [{ urunId: 1, adet: 2 }, { urunId: 2, adet: 1 }]);
});
test("başarılı sipariş sepeti boşaltır", () => {
  const s = sepetOlustur([{ urunId: 1, adet: 1 }]);
  s.siparisBaslat(); s.siparisBitir(true);
  assert.deepEqual(s.anlik(), []); assert.equal(s.kilitli(), false);
});
test("bozuk kayıt ayıklanır, anlık kopya sepeti değiştiremez, adet sınırı korunur", () => {
  const s = sepetOlustur([null, { urunId: 1, adet: 9 }, { urunId: 1, adet: 2 }, { urunId: -2, adet: 4 }]);
  s.ekle(1); s.ekle(1); s.anlik()[0].adet = 3;
  assert.deepEqual(s.anlik(), [{ urunId: 1, adet: 10 }]);
});
test("API filtre isteği ve sunucunun doğrulama hatası", async t => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (options.method === "POST") return new Response(JSON.stringify({ hata: "Geçersiz", ayrintilar: ["Masa"] }), { status: 400 });
    assert.ok(url.endsWith("/api/urunler?enFazlaFiyat=75"));
    return new Response(JSON.stringify([{ id: 1, fiyat: 30 }]));
  });
  assert.deepEqual(await urunleriGetir({ enFazlaFiyat: 75 }), [{ id: 1, fiyat: 30 }]);
  await assert.rejects(siparisEkle({ masaNo: 31, kalemler: [] }), e => e.durumKodu === 400 && e.ayrintilar[0] === "Masa");
});
test("API geçersiz JSON yanıtında açıklayıcı hata verir", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("<html>Hata</html>", { status: 502 }));
  await assert.rejects(urunleriGetir(), e => e.durumKodu === 502 && /JSON/.test(e.message));
});
test("döviz bağlantısı kesilirse TL ile devam edilebilir", async t => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  assert.equal(await dovizGetir(), null);
});
test("geçersiz kur reddedilir", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ rates: { EUR: 0, USD: 1 } })));
  assert.equal(await dovizGetir(), null);
});
