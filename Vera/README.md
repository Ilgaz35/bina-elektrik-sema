# Vera Rezidans

Dört katlı konut konsepti, çevrimdışı Three.js turu ve elektrik ön projesi.

## Gezinti

- Sayfa açılınca 17 saniyelik sinematik oynar: ışıklar kat kat yanar, katlar ayrılır, enerji ana panodan dairelere yükselir. "Açılışı geç" düğmesi veya Esc ile geçin, film simgesiyle yeniden izleyin. Adresin sonuna `#atla` eklerseniz hiç oynamaz. Sistemde azaltılmış hareket açıksa atlanır.
- Kat planı ve Elektrik görünümünde seçilen katın üstü açılır. Elektrik hatlarında ışık darbeleri ve oklar kaynaktan yüke enerji aktarımını gösterir. Alternatif akımda elektronların kendisi tek yönde ilerlemez. Sigorta düğmesi seçili devreyi keser.

Hazır model için Vera.html dosyasını WebGL 2 destekli tarayıcıda açın. Sunucu veya internet bağlantısı gerekmez.

- Dışarıda sürükleyerek binayı döndürün. Fare tekerleği veya + ve − düğmeleriyle yaklaşın.
- Kat planında istediğiniz odaya dokunun. İçeride fareyle sürükleyerek bakın, WASD veya ok tuşları ile yürüyün. Alt menü oda ve kat holü kısayollarını içerir.
- Kat holünden soldaki merdiveni takip edin. Sahanlıkta dönüp diğer koldan bir üst kata çıkın. Katlara doğrudan ulaşmak için soldaki kat seçiciyi kullanın. Asansör görsel modeldir.
- Güneş ve ay simgeleri gündüz ve akşam görünümleri arasında geçiş yapar. A1, A2 ve A3 aynı kattaki aydınlatma gruplarını görselleştirir. Dekoratif ışıklar temsili olarak gruplanmıştır.
- Elektrik görünümünde önce kat, sonra devre seçin. Numaralı noktalara dokunarak koordinatları öğrenin. Bina kolonları düğmesi ana beslemeleri gösterir. Tek hat şemasında bina, daire veya ortak pano seçin.
- Zemin katta O2 ve O3 mevcuttur. O1 her katta tekrarlanır. V1 ve Y1 zayıf akım noktalarıdır.

## Kaynakları çalıştırma

Arşivi yazılabilir bir klasöre çıkarın. Node.js 24 ve Chrome ile test edildi. Terminalde kaynak dizinine geçip aşağıdaki komutları çalıştırın.

    npm ci
    node build.cjs
    node walktest.mjs
    node shoot.cjs
    node book.mjs

Derleme komutu bir üst dizindeki outputs klasörüne Vera.html yazar. shoot.cjs sunum karelerini yerel Chrome ile modelden üretir. book.mjs bu kareleri kullanarak iki PDF ile nokta listesini aynı outputs klasörüne yazar. qa.cjs temel etkileşimleri Chrome'da sınar.

- textures.js kumaş, ahşap, mermer, metal ve yaprak dokularını kodla üretir. kit.js minder, örtü, perde ve torna gibi modelleme araçlarıdır. Hazır 3B model kullanılmaz.
- head.js, interior.js ve model.js sırasıyla yapı elemanlarını, iç mekânı, çevreyi ve enerji akışını içerir. Derleme bu parçaları scene.js olarak birleştirir.
- app.js ve ui.js derlemede main.js dosyasında birleşir. app.js görüntü hattını, geçişleri ve sinematiği tutar. Kamera hareket ederken çözünürlük cihaza göre düşer, kamera durunca tam kalite kare çizilir. template.html arayüz ve stil şablonudur.
- plan.js mimari aksları, katları, elektrik devrelerini ve koordinatları tutar. schema.js tek hat çizimlerini üretir. walk.js merdiven hareketini hesaplar.
- Nokta listesi UTF-8 ve noktalı virgül ayırıcı kullanır. Koordinatlar metredir. Kat kotu, zemin kata göre her katta 3,45 m artar.

## Kapsam

15 × 8 m konut aksları üzerinden yaklaşık 120 m² brüt daire ve önünde yaklaşık 30 m² teras varsayıldı. Dört kat aynı daire planını kullanır. Konum, ruhsat veya satılabilir alan taahhüdü yoktur.

Bu çalışma görsel bir ön projedir. Elektrik devreleri, yükleri, cihazlar, algılama, topraklama ve güzergâhlar şematiktir. Nokta koordinatları montaj ölçüsü değildir. Saha incelemesi ve mühendislik hesapları olmadan uygulama veya satın alma amacıyla kullanmayın. Yangın algılama, asansör, acil aydınlatma ve bahçe ekipmanı için detay projeleri içermez.

## Görsel kaynaklar

Three.js MIT lisansı ile, Manrope ve Cormorant Garamond yazı tipleri SIL Open Font License ile kullanıldı. Bildirimler HTML dosyasına gömülü ve arşivde yer alıyor.

Poly Haven çevre panoramaları ve yüzey dokuları CC0 kapsamında kullanıldı. https://polyhaven.com/license

- https://polyhaven.com/a/dikhololo_sunset
- https://polyhaven.com/a/rosendal_park_sunset
- https://polyhaven.com/a/plastered_wall_02
- https://polyhaven.com/a/fine_grained_wood
- https://polyhaven.com/a/marble_01
- https://polyhaven.com/a/herringbone_parquet
- https://polyhaven.com/a/large_floor_tiles_02
- https://polyhaven.com/a/grass_ground
