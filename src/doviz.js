export async function dovizGetir() {
  try {
    const parametreler = new URLSearchParams({ base: "TRY", symbols: "EUR,USD" });
    const cevap = await fetch("https://api.frankfurter.dev/v1/latest?" + parametreler, { signal: AbortSignal.timeout(5000) });
    if (!cevap.ok) throw new Error("Kur alınamadı.");
    const veri = await cevap.json();
    if (!Number.isFinite(veri.rates?.EUR) || veri.rates.EUR <= 0 || !Number.isFinite(veri.rates?.USD) || veri.rates.USD <= 0) return null;
    return veri;
  } catch {
    return null;
  }
}
