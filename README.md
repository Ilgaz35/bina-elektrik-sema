# Vera Rezidans · Bina elektrik şeması

Dört katlı bir konutun gezilebilir Three.js modeli, elektrik ön projesi ve sunum dosyaları. Her katta aynı 2+1 planı, yaklaşık 120 m² brüt daire ve 30 m² teras bulunur.

![Vera Rezidans bahçe cephesi](outputs/Vera-Cephe.jpg)

## 3B turu açın

1. [Tüm projeyi ZIP olarak indirin](https://github.com/Ilgaz35/bina-elektrik-sema/archive/refs/heads/main.zip) ve arşivi çıkarın.
2. **[outputs/Vera.html](outputs/Vera.html)** dosyasını Chrome veya Edge ile açın. Model, dokular, yazı tipleri ve Three.js bu dosyaya gömülüdür. Gezinmek için kurulum, anahtar, sunucu veya internet bağlantısı gerekmez.
3. Kat planında bir odaya tıklayın. WASD veya ok tuşlarıyla yürüyün, fareyle sürükleyerek bakın. Kat menüsüyle veya merdivenlerden kat değiştirin.
4. Elektrik sekmesinde bir devre seçin. Numaralı noktalar tip ve koordinat bilgisini gösterir. Tek hat şemasında bina, dört daire ve ortak alan panolarını inceleyin.

## Proje dosyaları

| İçerik | Dosya |
| --- | --- |
| Mimari sunum | [4 sayfa PDF](outputs/Vera-Sunum.pdf) |
| Tek hat şemaları, tesisat planları, devre ve yük çizelgeleri | [9 sayfa PDF](outputs/Vera-Elektrik.pdf) |
| 262 elektrik noktası | [CSV](outputs/Vera-Noktalar.csv) |
| Düzenlenebilir kaynaklar ve görsel malzemeler | [Vera klasörü](Vera/) |
| İlk kaynak paketi | [ZIP](outputs/Vera-Kaynak.zip) |
| Teknik açıklamalar, lisanslar ve kontroller | [Kaynak kılavuzu](Vera/README.md) |

## Geliştiriciler ve yapay zekâ araçları

Başlangıç noktası [Vera/plan.js](Vera/plan.js). Kat ölçüleri, duvarlar, oda kameraları, panolar, devreler ve tesisat güzergâhları bu dosyada tanımlanır. Üretilen HTML yerine kaynakları düzenleyin. Tüm kod ve görseller ana dalda normal Git dosyaları olarak tutulur. Alt modül veya Git LFS gerekmez.

- **Mimari ve malzemeler** — [head.js](Vera/head.js), [kit.js](Vera/kit.js), [textures.js](Vera/textures.js), [interior.js](Vera/interior.js), [model.js](Vera/model.js)
- **Gezinti ve arayüz** — [app.js](Vera/app.js), [walk.js](Vera/walk.js), [ui.js](Vera/ui.js), [template.html](Vera/template.html)
- **Elektrik şeması ve raporlar** — [schema.js](Vera/schema.js), [book.mjs](Vera/book.mjs)
- **Çevrimdışı derleme ve görüntüler** — [build.cjs](Vera/build.cjs), [shoot.cjs](Vera/shoot.cjs)

Koordinatlar metre cinsindendir. X sağa, Y yukarı ve Z terasa doğru artar. CSV UTF-8 kodlamalıdır, alanlar noktalı virgülle ayrılır. Katlar arasında aynı devre numaraları tekrar eder. Nokta kimliğini kat, bölüm ve nokta koduyla birlikte okuyun.

### Kaynaktan çalıştırma

Node.js 24 ile test edildi. Bağımlılıkları ilk defa kurmak için ağ bağlantısı gerekir.

```sh
git clone https://github.com/Ilgaz35/bina-elektrik-sema.git
cd bina-elektrik-sema/Vera
npm ci
node build.cjs
node walktest.mjs
```

Çıktı üst dizindeki `outputs/Vera.html` dosyasıdır. Chrome kurulu bir bilgisayarda `node qa.cjs` ile etkileşimleri sınayın. Mimari değişikliklerden sonra `node shoot.cjs` ve ardından `node book.mjs` çalıştırarak görselleri, PDF belgelerini ve CSV listesini yenileyin.

## Kapsam

Kurgusal mimari konsept ve elektrik ön projesidir. Yükler ve güzergâhlar örnektir. Montaj ve uygulama öncesinde saha verileri ile yetkili elektrik mühendisinin hesapları gerekir. [Görsel kaynaklar ve lisans bilgileri](Vera/README.md#görsel-kaynaklar) kaynak klasöründedir.
