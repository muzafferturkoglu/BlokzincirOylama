# 5.6 Tartışma: Görüşünüzü Bekleyen Yedi Konu

Bu belgede sizin adınıza görüş yazılmadı. Her konuda bölümde şu an ne yazdığı, ölçümlerin neyi gösterdiği ve neyi göstermediği var. Görüşünüzü kendi cümlelerinizle “Görüşünüz” satırının altına yazın. İki üç cümle yeterli. İstemediğiniz konuyu boş bırakabilirsiniz.

## 1. Merkle kökünden vazgeçmek

**Yeri:** 5.6.1, ikinci paragraf (“Merkle kökünden vazgeçilmesiyle…”)

**Metinde şu an yazan:** Yetkili, listede görünmeyen bir adrese artık oy hakkı veremiyor. Listeye kimin yazılacağına yine kendisi karar veriyor.

**Gösterilen:** 1.000 adreslik listenin yüklenmesi 22,5 kat gas harcıyor. Bu listede her oy 8.478 gas daha az harcıyor.

**Gösterilmeyen:** Eski sürümde böyle bir saldırının başarılı olduğunu gösteren bir test yok. Sorun tasarım incelemesinde bulundu.

**Soru:** Elde edilen görünürlük, artan liste gas’ına değer mi?

**Görüşünüz:**

## 2. Ülke ölçeği

**Yeri:** 5.6.3, “Üçüncüsü, ölçümler 1.000 seçmenle sınırlıdır.”

**Metinde şu an yazan:** 1.000.000 seçmen için liste yaklaşık 24, tek pusuladaki açık oylar yaklaşık 90 milyar gas gerektirir. Bunlar uzatmadır. Uygulanabilirlik bu ölçümlerden çıkarılamaz.

**Gösterilen:** 1.000 adrese kadar gas yaklaşık doğrusal arttı.

**Gösterilmeyen:** Gerçek ağdaki süre, ücret ve eşzamanlı kullanım.

**Soru:** Bu konuda yalnızca “ölçülmedi” demek yeterli mi, yoksa ülke ölçeği hakkında bir değerlendirmeniz var mı?

**Görüşünüz:**

## 3. Güvenin kurula geçmesi ve onay eşiği

**Yeri:** 5.6.1, dördüncü ve beşinci paragraflar (“Sandık tutanağında güven…”)

**Metinde şu an yazan:** Koruma eşiğe bağlı. Yüksek eşik anlaşarak yanlış girişi zorlaştırıyor, ama tek bir üye de kesinleşmeyi engelleyebiliyor.

**Gösterilen:** Üç üyede iki yanlış giriş eşik iki iken kesinleşti, eşik üç iken kesinleşmedi. Girişler düzeltilebildiğinde sıra, yarıyı aşan bazı eşiklerde de sonucu değiştirdi.

**Gösterilmeyen:** Gerçek kurulların ne sıklıkta anlaşamadığı ya da girişini düzelttiği.

**Soru:** Güvenin kurula geçmesi hangi seçimlerde kabul edilebilir? Bir eşik önerir misiniz?

**Görüşünüz:**

## 4. İki sınırlılığın niteliği

**Yeri:** 5.6.3, ilk madde; bulgular 5.1.3’te

**Metinde şu an yazan:** İki sınırlılık, kapsama ölçümüyle değil, kod incelemesi ve ek testlerle belirlendi.

**Gösterilen:** SandikPlatformu aynı seçeneği iki kez kabul ediyor; OylamaPlatformu ve web formu reddediyor. Eşiğin seçimi yöneticiye bırakılmış, form yalnızca eşik bir için uyarıyor.

**Gösterilmeyen:** Bunların bilerek yapıldığını gösteren bir proje kaydı bulunamadı.

**Soru:** Bunları tasarım tercihi mi, eksiklik mi sayıyorsunuz? Neden bu sürümde düzeltmediniz?

**Görüşünüz:**

## 5. Hangi yöntem hangi seçime uygun?

**Yeri:** Metinde bu yorum yok. 5.6.2’nin sonuna eklenebilir.

**Gösterilen:** 500 seçmende toplam gas açık oyda 57.953.673, kapalı zarfta 116.439.721, tek sandıklı tutanakta 1.329.387. İlk iki yöntemde her seçmene cüzdan gerekir. Kapalı zarfta seçmen ikinci bir işlem yapar. Sandıkta oylar kâğıtta kalır.

**Gösterilmeyen:** Kullanıcılarla bir deneme yapılmadı.

**Soru:** Örneğin apartman, okul ya da dernek seçiminde hangisini önerirsiniz ve neden?

**Görüşünüz:**

## 6. Yeniden sayım ve yazılımdan bağımsızlık

**Yeri:** 5.6.1, üçüncü paragraf (“Rivest (2008, s. 3759)…”)

**Metinde şu an yazan:** Kâğıt pusulalar ayrı bir kayıt olarak kalıyor. Platformda yeniden sayım süreci olmadığı için yazılımdan bağımsızlığın sağlandığı söylenemiyor.

**Gösterilen:** Sözleşmede kâğıt tutanağın görüntüsüne ait özet için bir alan var, mevcut arayüz bunu kullanmıyor.

**Gösterilmeyen:** Kâğıtla zincirdeki sonucun karşılaştırıldığı bir uygulama yapılmadı.

**Soru:** Yeniden sayım sürecinin olmaması bu proje için ne kadar önemli?

**Görüşünüz:**

## 7. Çalışmanın katkısı

**Yeri:** 5.6.3, son paragraf (“Bu sınırlarla birlikte çalışma…”)

**Metinde şu an yazan:** Üç yöntemin gas’ı aynı koşullarda ölçüldü, seçmen kaydını sözleşmede saklamanın maliyeti belirlendi.

**Sınır:** Rodríguez-Pérez vd. (2019) tam metni okunmadığı için “ilk” ya da “özgün” denemez. Merkle sorununu Onur ve Yurdakul (2023), tutanağın zincire yazılmasını Lie vd. (2024) daha önce ele aldı.

**Soru:** Bu çalışmada sizce en değerli sonuç hangisi? Bunu nasıl anlatmak istersiniz?

**Görüşünüz:**
