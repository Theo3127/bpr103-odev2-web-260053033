// Sepet işlemleri yeni bir dizi döndürür; sipariş beklerken hiçbir değişiklik yapılmaz.
export function sepetOlustur(ilk = []) {
  let kilitli = false;
  let kalemler = [];
  if (Array.isArray(ilk)) {
    for (const k of ilk) {
      if (k && Number.isSafeInteger(k.urunId) && k.urunId > 0 && Number.isInteger(k.adet) && k.adet >= 1 && k.adet <= 10 &&
          !kalemler.some(x => x.urunId === k.urunId)) kalemler.push({ urunId: k.urunId, adet: k.adet });
    }
  }
  const anlik = () => kalemler.map(k => ({ ...k }));
  return {
    anlik,
    kilitli: () => kilitli,
    ekle(id) {
      if (kilitli || !Number.isSafeInteger(id) || id < 1) return;
      kalemler = kalemler.some(k => k.urunId === id)
        ? kalemler.map(k => k.urunId === id ? { ...k, adet: Math.min(10, k.adet + 1) } : k)
        : [...kalemler, { urunId: id, adet: 1 }];
    },
    azalt(id) {
      if (!kilitli) kalemler = kalemler.flatMap(k => k.urunId !== id ? [k] : k.adet > 1 ? [{ ...k, adet: k.adet - 1 }] : []);
    },
    cikar(id) {
      if (!kilitli) kalemler = kalemler.filter(k => k.urunId !== id);
    },
    siparisBaslat() {
      if (kilitli) return null;
      kilitli = true;
      return anlik();
    },
    siparisBitir(basarili) {
      if (!kilitli) return;
      if (basarili) kalemler = [];
      kilitli = false;
    }
  };
}
