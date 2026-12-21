import "./style.css";
import { sec } from "./ekran.js";
import { musteriBaslat, musteriYenile } from "./musteri.js";
import { yonetimBaslat, yonetimYenile } from "./yonetim.js";
console.log("BPR103 Ödev 2 | Oktay Kılıç | 260053033");
musteriBaslat();
yonetimBaslat();
function sekmeAc(sekme) {
  const yonetim = sekme === "yonetim";
  sec("musteriBolum").classList.toggle("gizli", yonetim);
  sec("yonetimBolum").classList.toggle("gizli", !yonetim);
  sec("musteriSekme").classList.toggle("secili", !yonetim);
  sec("yonetimSekme").classList.toggle("secili", yonetim);
  sec("musteriSekme").setAttribute("aria-pressed", String(!yonetim));
  sec("yonetimSekme").setAttribute("aria-pressed", String(yonetim));
  localStorage.setItem("odev2-sekme", sekme);
  if (yonetim) yonetimYenile();
  else musteriYenile();
}
sec("musteriSekme").addEventListener("click", () => sekmeAc("musteri"));
sec("yonetimSekme").addEventListener("click", () => sekmeAc("yonetim"));
const ilkSekme = localStorage.getItem("odev2-sekme") === "yonetim" ? "yonetim" : "musteri";
sekmeAc(ilkSekme);
if (ilkSekme === "yonetim") musteriYenile();
