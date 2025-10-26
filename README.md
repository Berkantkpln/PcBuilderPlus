# 💻 PcBuilder+

Modern web teknolojileriyle geliştirilmiş, kullanıcıların **uyumlu donanım parçaları seçerek kendi bilgisayarlarını oluşturmasına** olanak tanıyan kapsamlı bir web uygulamasıdır.

---

## 🚀 Özellikler

### 🔧 Temel Fonksiyonlar
- 11 farklı bileşen kategorisi:  
  *(Anakart, İşlemci, RAM, GPU, PSU, Kasa, Depolama, Monitör, Klavye, Fare, CPU Soğutucu)*
- Akıllı **uyumluluk kontrol sistemi** ve çift taraflı filtreleme  
- Gerçek zamanlı **toplam fiyat** hesaplama  
- Gelişmiş filtreleme (marka, fiyat, özellik, stok durumu)  
- Ürün **karşılaştırma** özelliği  
- **Sepet sistemi**  
- **Tamamen responsive** tasarım (mobil, tablet, masaüstü)

---

## 🧠 Uyumluluk Sistemi

Uygulama, seçilen donanımlar arasında otomatik olarak uyumluluk denetimi yapar:

| Kontrol Türü | Açıklama |
|---------------|-----------|
| **CPU ↔ Anakart** | Soket ve nesil uyumluluğu |
| **RAM ↔ Anakart** | DDR tipi, hız, slot sayısı |
| **GPU ↔ PSU** | Güç tüketimi ve konnektör uyumluluğu |
| **Kasa Uyumluluğu** | Form faktör, boyut, clearance kontrolü |
| **Soğutucu Uyumluluğu** | TDP değeri ve yükseklik kontrolü |



---

## 🧩 Kurulum

```bash
# Projeyi klonla
git clone [repo-url]
cd pc-toplama

# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm start

