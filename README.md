# Forte

Angular 20 ve ASP.NET Core 9 ile kişisel görev yönetimi. Görevleri liste veya Kanban görünümünde takip edebilir, öncelik ve bitiş tarihi belirleyebilir, kategorilerle düzenleyebilirsiniz.

## Kurulum

Node.js 22.12+, npm, .NET 9 SDK, EF Core CLI 9 ve PostgreSQL gerekir. Komutlar depo kökünden başlayan iki ayrı PowerShell oturumu içindir.

### API

PostgreSQL bağlantı bilgilerini kendi kurulumunuza göre girin. Uygulama JWT anahtarını ve bağlantı dizesini ortam değişkenlerinden okur. Örnek komut her çalıştırıldığında yeni bir geliştirme anahtarı üretir ve önceki oturumları geçersiz kılar. Üretimde anahtarı gizli bilgi yöneticisinde saklayın.

~~~powershell
Set-Location Backend/TaskManagement.API/ForteProject
$env:ConnectionStrings__PostgreSQL = Read-Host "PostgreSQL bağlantı dizesi"
$key = New-Object byte[] 48
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($key)
$env:JwtSettings__SecretKey = [Convert]::ToBase64String($key)
dotnet ef database update
dotnet run --launch-profile http
~~~

[Swagger](http://localhost:5153/swagger) geliştirme ortamında kullanılabilir. Geçişler eski demo kullanıcısını devre dışı bırakır. İlk giriş için yeni bir hesap oluşturun.

### Web

~~~powershell
Set-Location Frontend/TaskManagement.Web
npm ci
npm start
~~~

[Uygulamayı aç](http://127.0.0.1:4200). Geliştirme sunucusu /api isteklerini 5153 numaralı porta iletir. Üretimde aynı alan adında /api yolunu API sunucusuna yönlendirin ve Angular rotaları için index.html geri dönüşünü ayarlayın.

## Doğrulama

~~~powershell
dotnet test Backend/TaskManagement.API/ForteProject.sln
Set-Location Frontend/TaskManagement.Web
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
~~~

Chrome testleri API yanıtlarını taklit eder. Gerçek veritabanı üzerinde kayıt, giriş, görev ekleme, düzenleme ve sürükleyerek durum değiştirme akışlarını ayrıca doğrulayın.
