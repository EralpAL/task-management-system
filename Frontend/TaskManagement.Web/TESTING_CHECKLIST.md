# 🧪 Frontend Test Checklist

## 📋 Temel Özellikler

### Dashboard
- [ ] İstatistik kartları görüntüleniyor
- [ ] Hızlı işlem butonları çalışıyor
- [ ] Son görevler listesi görüntüleniyor
- [ ] Misafir kullanıcılar için giriş/kayıt butonları

### Navigation
- [ ] Logo ve brand görüntüleniyor
- [ ] Menü linkleri çalışıyor
- [ ] Theme toggle çalışıyor (3 mod)
- [ ] User menu açılıyor
- [ ] Responsive menü (mobile)

## 🎯 Task Management

### Task List
- [ ] Görevler grid view'da listeleniyor
- [ ] Kanban board view'a geçiş yapılabiliyor
- [ ] Filtreleme çalışıyor:
  - [ ] Arama (başlık/açıklama)
  - [ ] Durum filtresi
  - [ ] Öncelik filtresi
  - [ ] Sıralama seçenekleri
- [ ] Pagination çalışıyor
- [ ] Yeni görev butonu çalışıyor

### Task Card
- [ ] Priority renk kodlaması görünüyor
- [ ] Status chip'leri doğru renklerde
- [ ] Due date warnings çalışıyor:
  - [ ] Gecikmiş (kırmızı)
  - [ ] Bugün (mavi)
  - [ ] Yaklaşan (turuncu)
- [ ] Progress bar görüntüleniyor
- [ ] Category chip görüntüleniyor
- [ ] Action menü çalışıyor

### Kanban Board
- [ ] 4 kolon görüntüleniyor (Todo, InProgress, Done, Archived)
- [ ] Drag & drop çalışıyor
- [ ] Görev durumu değişiyor
- [ ] Bildirim mesajı görüntüleniyor
- [ ] Boş kolonlar için placeholder

## 🎨 UI/UX Özellikleri

### Theme System
- [ ] Light theme doğru renklerde
- [ ] Dark theme doğru renklerde
- [ ] Auto theme sistem temasını takip ediyor
- [ ] Theme değişimi smooth
- [ ] Tüm component'ler theme'e uyumlu

### Responsive Design
- [ ] Mobile'da navigation collapse oluyor
- [ ] Grid layout responsive
- [ ] Form'lar mobile'da düzgün
- [ ] Touch gestures çalışıyor

### Animations
- [ ] Hover effects çalışıyor
- [ ] Loading animations
- [ ] Page transitions
- [ ] Drag & drop visual feedback

## 📁 Component'ler

### File Upload
- [ ] Drag & drop area çalışıyor
- [ ] File selection çalışıyor
- [ ] Progress bar görüntüleniyor
- [ ] File type validation
- [ ] File size validation
- [ ] File removal çalışıyor

### Comment Section
- [ ] Yorum ekleme formu çalışıyor
- [ ] Yorum listesi görüntüleniyor
- [ ] Yorum düzenleme çalışıyor
- [ ] Yorum silme çalışıyor
- [ ] Avatar'lar görüntüleniyor

### Pagination
- [ ] Sayfa numaraları görüntüleniyor
- [ ] İlk/Son sayfa butonları
- [ ] Önceki/Sonraki butonları
- [ ] Sayfa boyutu değiştirme
- [ ] Toplam item sayısı gösterimi

## 🔧 Technical Features

### Performance
- [ ] Sayfa yükleme hızı (<3s)
- [ ] Component lazy loading
- [ ] Smooth scrolling
- [ ] Memory usage stabil

### Storage
- [ ] Theme tercihi kaydediliyor
- [ ] Filter ayarları hatırlanıyor
- [ ] Pagination ayarları korunuyor

### Error Handling
- [ ] Network hataları yakalanıyor
- [ ] Form validation çalışıyor
- [ ] User-friendly error messages
- [ ] Loading states

## 📱 Mobile Specific

### Touch Interactions
- [ ] Tap gestures çalışıyor
- [ ] Swipe gestures (varsa)
- [ ] Pinch to zoom disabled (uygun yerlerde)
- [ ] Touch feedback

### Mobile Layout
- [ ] Content viewport'a sığıyor
- [ ] Font boyutları okunabilir
- [ ] Button'lar touch-friendly (min 44px)
- [ ] Form field'lar erişilebilir

## 🌐 Browser Compatibility

Test edilecek tarayıcılar:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

## 🚀 Performance Metrics

Hedef değerler:
- [ ] First Paint < 1.5s
- [ ] Largest Contentful Paint < 2.5s
- [ ] First Input Delay < 100ms
- [ ] Cumulative Layout Shift < 0.1

---

## 🐛 Bug Reporting

Hata bulduğunuzda kaydedin:
- Tarayıcı ve versiyon
- Cihaz tipi (mobile/desktop)
- Adım adım tekrarlama
- Beklenen vs gerçekleşen davranış
- Screenshot (varsa)

