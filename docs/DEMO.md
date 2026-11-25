# Demo KÄ±lavuzu

Bu kÄ±lavuz, sunumda kullanÄ±lacak demo ortamÄ±nÄ±n nasÄ±l Ã§alÄ±ÅŸtÄ±rÄ±lacaÄŸÄ±nÄ± anlatÄ±r.
TÃ¼m komutlar `blockchain` klasÃ¶rÃ¼nde Ã§alÄ±ÅŸtÄ±rÄ±lÄ±r.

## Demoda neler var?

| SeÃ§im | Ã–lÃ§ek | BÃ¶lgeler | Pusulalar | SeÃ§men |
|---|---|---|---|---|
| **Haziran Genel Kurulu â€“ Ã‡Ä±nar ApartmanÄ±** | KÃ¼Ã§Ã¼k | 1 (Apartman Sakinleri), gÃ¶revli yok | YÃ¶netici seÃ§imi Â· "AsansÃ¶r yapÄ±lsÄ±n mÄ±?" (Evet/HayÄ±r/Ã‡ekimser) Â· "Aidat 750 TL'ye Ã§Ä±karÄ±lsÄ±n mÄ±?" (Evet/HayÄ±r) | 5 |
| **2028 Genel SeÃ§imi (Demo)** | BÃ¼yÃ¼k | 3 (Ankara 1, Ä°zmir 1, Ä°stanbul 1), her birinin gÃ¶revlisi var | CumhurbaÅŸkanlÄ±ÄŸÄ± (tÃ¼m bÃ¶lgeler) Â· Milletvekili â€“ Ankara 1 Â· Milletvekili â€“ Ä°zmir 1 Â· Milletvekili â€“ Ä°stanbul 1 | 10 |

Aday ve parti adlarÄ± hayalidir.

### Hesaplar ve rolleri

Demo aÄŸÄ± aÃ§Ä±lÄ±rken 20 test hesabÄ±nÄ± (`Account #0` â€¦ `#19`) ve Ã¶zel anahtarlarÄ±nÄ± listeler. Bu hesaplar **yalnÄ±zca deneme aÄŸÄ±nda** geÃ§erlidir ve herkesÃ§e bilinir; gerÃ§ek aÄŸda asla kullanÄ±lmamalÄ±dÄ±r.

| Hesap | Rol |
|---|---|
| #0 | Ãœlke seÃ§imi yÃ¶neticisi |
| #1 | Apartman yÃ¶neticisi |
| #2 / #3 / #4 | Ankara 1 / Ä°zmir 1 / Ä°stanbul 1 gÃ¶revlisi |
| #5 â€“ #9 | Apartman sakinleri |
| #10 â€“ #13 | Ankara 1 seÃ§menleri |
| #14 â€“ #16 | Ä°zmir 1 seÃ§menleri |
| #17 â€“ #19 | Ä°stanbul 1 seÃ§menleri |

`demo:ornek-oylar` komutu her bÃ¶lgenin **son seÃ§menini** (#9, #13, #16, #19) bilerek oy vermeden bÄ±rakÄ±r; sunumda bu seÃ§menlerle canlÄ± oy verilir.

## Ã‡alÄ±ÅŸtÄ±rma

Ä°ki terminal penceresi gerekir.

**1. terminal: demo aÄŸÄ±nÄ± baÅŸlat** (aÃ§Ä±k kalmalÄ±; kapatÄ±nca tÃ¼m veriler silinir)

```powershell
npm run demo:dugum
```

**2. terminal: demoyu kur ve yÃ¶net**

```powershell
npm run demo:kur
```

**3. terminal: web sitesini baÅŸlat** (`frontend` klasÃ¶rÃ¼nde)

```powershell
npm run gelistir
```

ArdÄ±ndan tarayÄ±cÄ±da **http://localhost:5173** adresini aÃ§Ä±n. Site, `demo:kur` komutunun Ã¼rettiÄŸi `frontend/public/dagitim.json` dosyasÄ±ndan sÃ¶zleÅŸmenin adresini okur ve verileri doÄŸrudan demo blokzincirinden gÃ¶sterir. Saat ileri sarÄ±ldÄ±ktan sonra sayfayÄ± yenileyin.

Kurulumdan sonra seÃ§imler **HazÄ±rlÄ±k** aÅŸamasÄ±ndadÄ±r ve 10 dakika sonra baÅŸlar. Beklememek iÃ§in:

| Komut | Ne yapar |
|---|---|
| `npm run demo:durum` | SeÃ§imlerin anlÄ±k durumunu gÃ¶sterir (aÅŸama, listeler, katÄ±lÄ±m; bittiyse sonuÃ§lar) |
| `npm run demo:baslat` | Saati oylamanÄ±n baÅŸÄ±na ileri sarar â†’ **Oylama** aÅŸamasÄ± |
| `npm run demo:ornek-oylar` | SeÃ§menlerin Ã§oÄŸu adÄ±na Ã¶rnek oylar verir (oylama sÃ¼rerken) |
| `npm run demo:bitir` | Saati oylamanÄ±n sonuna ileri sarar â†’ **Bitti** aÅŸamasÄ±, sonuÃ§lar gÃ¶rÃ¼nÃ¼r |
| `npm run demo:sonraki-asama` | Saati, **herhangi bir** seÃ§imin (siteden kurulanlar dahil) en yakÄ±n baÅŸlangÄ±Ã§/bitiÅŸ anÄ±na ileri sarar |
| `npm run demo:cift-kayit` | GÃ¶revli hatasÄ±yla bir seÃ§menin iki bÃ¶lgeye kaydedildiÄŸi Ã¶rnek seÃ§im kurar; ÅŸeffaflÄ±k paneli bunu yakalar (tehdit modeli T-14) |

Siteden seÃ§men listesi yÃ¼klemek iÃ§in Ã¶rnek dosya: [ornek-secmen-listesi.csv](ornek-secmen-listesi.csv) (#10â€“#13 hesaplarÄ±).

### Ã–nerilen sunum akÄ±ÅŸÄ±

1. `demo:kur` â†’ seÃ§imler HazÄ±rlÄ±k aÅŸamasÄ±nda, ayarlar deÄŸiÅŸtirilebilir.
2. `demo:baslat` â†’ oylama baÅŸlar, ayarlar **kilitlenir**.
3. `demo:ornek-oylar` â†’ sonuÃ§ ekranlarÄ± dolsun.
4. *(AÅŸama 6'dan sonra)* Web sitesinden kalan seÃ§menlerle canlÄ± oy verilir.
5. `demo:bitir` â†’ sonuÃ§lar aÃ§Ä±klanÄ±r.

### BaÅŸtan baÅŸlamak

1. terminalde demo aÄŸÄ±nÄ± kapatÄ±n (`Ctrl + C`) ve yeniden baÅŸlatÄ±n, ardÄ±ndan 2. terminalde `npm run demo:kur` Ã§alÄ±ÅŸtÄ±rÄ±n.

## "Saati ileri sarmak hile deÄŸil mi?"

HayÄ±r. Saati ileri sarmak **yalnÄ±zca bilgisayardaki deneme aÄŸÄ±nda** mÃ¼mkÃ¼ndÃ¼r ve sunumda bir gÃ¼nlÃ¼k oylamayÄ± beklememek iÃ§in kullanÄ±lÄ±r. GerÃ§ek bir blokzincirde saati kimse deÄŸiÅŸtiremez; sistemin "baÅŸlamÄ±ÅŸ seÃ§ime kimse dokunamaz" gÃ¼vencesi tam olarak buna dayanÄ±r.

## SÄ±k karÅŸÄ±laÅŸÄ±lan durumlar

| Mesaj | Ã‡Ã¶zÃ¼m |
|---|---|
| PowerShell'de `running scripts is disabled on this system` | Windows betik engeli. Komutlarda `npm` yerine **`npm.cmd`** yazÄ±n (Ã¶r. `npm.cmd run demo:dugum`). |
| MetaMask'te `nonce` hatasÄ± (demo aÄŸÄ± yeniden baÅŸlatÄ±ldÄ±ktan sonra) | MetaMask â†’ Ayarlar â†’ GeliÅŸmiÅŸ â†’ **"Etkinlik sekmesi verilerini temizle"** |
| `Ã–nce demo kurulmalÄ±` | `npm run demo:kur` Ã§alÄ±ÅŸtÄ±rÄ±n. |
| `SÃ¶zleÅŸme bu aÄŸda bulunamadÄ±` | Demo aÄŸÄ± yeniden baÅŸlatÄ±lmÄ±ÅŸ; `npm run demo:kur` Ã§alÄ±ÅŸtÄ±rÄ±n. |
| `Oylama henÃ¼z baÅŸlamadÄ±` | `npm run demo:baslat` Ã§alÄ±ÅŸtÄ±rÄ±n. |
| `Oylama bitmiÅŸ` | BaÅŸtan baÅŸlamak iÃ§in yukarÄ±daki adÄ±mlarÄ± izleyin. |
| BaÄŸlantÄ± hatasÄ± (`ECONNREFUSED`) | 1. terminalde `npm run demo:dugum` Ã§alÄ±ÅŸmÄ±yor; baÅŸlatÄ±n. |
| Sitede "Demo blokzincirine baÄŸlanÄ±lamadÄ±" | 1. terminalde demo aÄŸÄ± Ã§alÄ±ÅŸmÄ±yor; baÅŸlatÄ±n ve `npm run demo:kur` Ã§alÄ±ÅŸtÄ±rÄ±n. |
| Sitede "SÃ¶zleÅŸme bilgisi bulunamadÄ±" | HenÃ¼z `npm run demo:kur` Ã§alÄ±ÅŸtÄ±rÄ±lmamÄ±ÅŸ. |
| Site eski aÅŸamayÄ± gÃ¶steriyor | Saat ileri sarÄ±ldÄ±ktan sonra sayfayÄ± yenileyin. |

## Demo hesaplarÄ±nÄ±n Ã¶zel anahtarlarÄ± (MetaMask'e iÃ§e aktarmak iÃ§in)

> âš ï¸ Bunlar Hardhat'in **herkesÃ§e bilinen test anahtarlarÄ±dÄ±r** ve yalnÄ±zca bilgisayardaki deneme aÄŸÄ±nda geÃ§erlidir. Bu hesaplara **asla gerÃ§ek para gÃ¶ndermeyin** ve gerÃ§ek bir aÄŸda kullanmayÄ±n. Demo aÄŸÄ± her baÅŸlatÄ±ldÄ±ÄŸÄ±nda aynÄ± anahtarlar kullanÄ±lÄ±r.

| Hesap | Rol | Adres | Ã–zel anahtar |
|---|---|---|---|
| #0 | Ãœlke seÃ§imi yÃ¶neticisi | `0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| #1 | Apartman yÃ¶neticisi | `0x70997970c51812dc3a010c7d01b50e0d17dc79c8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |
| #2 | Ankara 1 gÃ¶revlisi | `0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc` | `0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a` |
| #3 | Ä°zmir 1 gÃ¶revlisi | `0x90f79bf6eb2c4f870365e785982e1f101e93b906` | `0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6` |
| #4 | Ä°stanbul 1 gÃ¶revlisi | `0x15d34aaf54267db7d7c367839aaf71a00a2c6a65` | `0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a` |
| #5 | Apartman sakini | `0x9965507d1a55bcc2695c58ba16fb37d819b0a4dc` | `0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba` |
| #6 | Apartman sakini | `0x976ea74026e726554db657fa54763abd0c3a0aa9` | `0x92db14e403b83dfe3df233f83dfa3a0d7096f21ca9b0d6d6b8d88b2b4ec1564e` |
| #7 | Apartman sakini | `0x14dc79964da2c08b23698b3d3cc7ca32193d9955` | `0x4bbbf85ce3377467afe5d46f804f221813b2bb87f24d81f60f1fcdbf7cbf4356` |
| #8 | Apartman sakini | `0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f` | `0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97` |
| #9 | Apartman sakini â€” canlÄ± oy iÃ§in boÅŸ bÄ±rakÄ±ldÄ± | `0xa0ee7a142d267c1f36714e4a8f75612f20a79720` | `0x2a871d0798f97d79848a013d4936a73bf4cc922c825d33c1cf7073dff6d409c6` |
| #10 | Ankara 1 seÃ§meni | `0xbcd4042de499d14e55001ccbb24a551f3b954096` | `0xf214f2b2cd398c806f84e317254e0f0b801d0643303237d97a22a48e01628897` |
| #11 | Ankara 1 seÃ§meni | `0x71be63f3384f5fb98995898a86b02fb2426c5788` | `0x701b615bbdfb9de65240bc28bd21bbc0d996645a3dd57e7b12bc2bdf6f192c82` |
| #12 | Ankara 1 seÃ§meni | `0xfabb0ac9d68b0b445fb7357272ff202c5651694a` | `0xa267530f49f8280200edf313ee7af6b827f2a8bce2897751d06a843f644967b1` |
| #13 | Ankara 1 seÃ§meni â€” canlÄ± oy iÃ§in boÅŸ bÄ±rakÄ±ldÄ± | `0x1cbd3b2770909d4e10f157cabc84c7264073c9ec` | `0x47c99abed3324a2707c28affff1267e45918ec8c3f20b8aa892e8b065d2942dd` |
| #14 | Ä°zmir 1 seÃ§meni | `0xdf3e18d64bc6a983f673ab319ccae4f1a57c7097` | `0xc526ee95bf44d8fc405a158bb884d9d1238d99f0612e9f33d006bb0789009aaa` |
| #15 | Ä°zmir 1 seÃ§meni | `0xcd3b766ccdd6ae721141f452c550ca635964ce71` | `0x8166f546bab6da521a8369cab06c5d2b9e46670292d85c875ee9ec20e84ffb61` |
| #16 | Ä°zmir 1 seÃ§meni â€” canlÄ± oy iÃ§in boÅŸ bÄ±rakÄ±ldÄ± | `0x2546bcd3c84621e976d8185a91a922ae77ecec30` | `0xea6c44ac03bff858b476bba40716402b03e41b8e97e276d1baec7c37d42484a0` |
| #17 | Ä°stanbul 1 seÃ§meni | `0xbda5747bfd65f08deb54cb465eb87d40e51b197e` | `0x689af8efa8c651a91ad287602527f3af2fe9f6501a7ac4b061667b5a93e037fd` |
| #18 | Ä°stanbul 1 seÃ§meni | `0xdd2fd4581271e230360230f9337d5c0430bf44c0` | `0xde9be858da4a475276426320d5e9262ecfc3ba460bfac56360bfa6c4c28b4ee0` |
| #19 | Ä°stanbul 1 seÃ§meni â€” canlÄ± oy iÃ§in boÅŸ bÄ±rakÄ±ldÄ± | `0x8626f6940e2eb28930efb4cef49b2d1f2c9c1199` | `0xdf57089febbacf7ba0bc227dafbffa9fc08a93fdc68e1e42411a14efcf23656e` |

