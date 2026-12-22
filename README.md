# BPR 103 Ödev 2 – Kafe Sipariş Sistemi

- Ders Kodu: BPR 103
- Ders Adı: Web Tasarımı ve Kodlama
- Dönem: 2026-2027 Güz
- Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
- Ödev No: 2
- Ödev Adı: Kafe Sipariş Sistemi
- Öğrenci Adı Soyadı: Oktay Kılıç
- Öğrenci No: 260053033
- Program: Bilgisayar Programcılığı
- GitHub Kullanıcı Adı: Theo3127
- GitHub Repo Linki: https://github.com/Theo3127/bpr103-odev2-api-260053033, https://github.com/Theo3127/bpr103-odev2-web-260053033
- Yayın Adresi (Ön Yüz): https://theo3127.github.io/bpr103-odev2-web-260053033/ (hedef adres; canlı yayın doğrulanmadı)
- API Adresi: http://localhost:3000 (yerel; Render yayın adresi doğrulanmadı)

## Kılıç Beach Café uygulaması

### Özellikler

- Müşteri: 16 ürün; kategori, arama, vejetaryen, stok ve fiyat sıralama / en fazla fiyat filtreleri API'de uygulanır.
- Fiyatlar TL ve Frankfurter kurları kullanılarak yaklaşık EUR/USD gösterilir; kur alınamazsa TL ile devam edilir.
- Sepette adet ve ürün çıkarma, masa numarasıyla sipariş, sunucu hata listesi, sipariş takibi.
- Yönetim: istatistik, ürün ekleme/düzenleme/silme, sipariş durumları/iptal ve durum filtresi. Hatalı okuma istekleri için elle yeniden deneme; kayıt sırasında form kilidi ve eski ağ cevaplarını yok sayma.
- Mobil uyumlu görünüm, sekme ve sepet için ödeve özgü localStorage anahtarları.

### Teknolojiler

Vanilla JavaScript, Vite, CSS Grid/Flexbox, fetch, URLSearchParams. Npm paketi: `canvas-confetti` yalnızca başarılı sipariş sonrası konfeti gösterir.

Dış API: Frankfurter v1; belgeler: https://frankfurter.dev/ ; uç nokta:
`https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD`.
Ürün ve kur istekleri Promise.all ile başlatılır.

### Yerel çalıştırma

Önce API klasöründe:
```bash
npm install
npm run dev
```
Sonra web klasöründe:
```bash
npm install
npm run dev
```
Tarayıcıda **http://localhost:5173** açın (127.0.0.1 değil, izin verilen köken localhost).

### Testler

```bash
npm test
```

22.12.2026 tarihinde 13 birim testi ve Vite derlemesi yerelde başarıyla tamamlandı.

### Yayın

Render'dan gerçek API adresini aldıktan sonra `src/config.js` içerisindeki varsayılan yayın adresini güncelleyin; geliştirmede localhost kullanılmalıdır. Ardından `npm run build` komutunu çalıştırıp docs klasörünü main dalına gönderin. GitHub Pages ayarı: Deploy from a branch / main /docs. **Uyarı:** Bu yedekteki `docs/` klasörü daha önceki bir derlemedir; son kaynak ve gerçek Render adresiyle `npm run build` çalıştırılmadan yayımlanacak güncel çıktı olarak kullanılmamalıdır.

### Bilinen sınırlar

Render ücretsiz planda uyuyabilir; ilk istek gecikebilir. Geçici JSON dosyalarına yazılan değişiklikler yeniden başlatma veya dağıtımda kaybolabilir. Yönetim işlevleri ödev amaçlıdır; gerçek kullanım için kimlik doğrulama gerekir.

**Yapay zekâ kullanımı:** ChatGPT kod geliştirme ve yerel testlerde kullanıldı. Öğrencinin kendi katkısı ve açıklaması gereklidir.

