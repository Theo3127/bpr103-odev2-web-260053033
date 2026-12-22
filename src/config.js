export const API_ADRESI = import.meta.env?.VITE_API_URL || (import.meta.env?.DEV ? "http://localhost:3000" : "https://bpr103-odev2-api-260053033.onrender.com");
export const KATEGORILER = {
  kahve: "Sıcak içecek", "soguk-icecek": "Soğuk içecek",
  tatli: "Tatlı", atistirmalik: "Atıştırmalık"
};
export const DURUMLAR = {
  hazirlaniyor: "Hazırlanıyor", hazir: "Hazır", "teslim-edildi": "Teslim edildi"
};
