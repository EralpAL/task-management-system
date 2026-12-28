using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ForteProject.Migrations
{
    /// <inheritdoc />
    public partial class SeedRandomCategories : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
			var random = new Random();
			string[] adjectives = new[] { "Hızlı", "Yavaş", "Akıllı", "Zeki", "Kreatif", "Dinamik", "Sessiz", "Güçlü", "Hassas", "Parlak", "Sade", "Şık", "Taze", "Sıkı", "Rahat" };
			string[] nouns = new[] { "Projeler", "Görevler", "Notlar", "Hedefler", "Toplantılar", "Fikirler", "Planlar", "Raporlar", "İşler", "Takip", "Kontroller", "Süreçler", "İnceleme", "Testler", "İyileştirme" };

			for (int i = 0; i < 20; i++)
			{
				// rastgele isim/sıra no
				string name = $"SeededCat-{adjectives[random.Next(adjectives.Length)]}-{nouns[random.Next(nouns.Length)]}-{i + 1}";
				string description = $"Otomatik oluşturulan kategori {i + 1}";
				string color = "#" + random.Next(0x1000000).ToString("X6");

				var id = Guid.NewGuid();

				// Bir kullanıcıya bağlamak için mevcut kullanıcılardan ilkini seçiyoruz
				string sql = $@"
					INSERT INTO ""Categories"" (""Id"", ""Name"", ""Description"", ""Color"", ""UserId"")
					VALUES ('{id}', '{name.Replace("'", "''")}', '{description.Replace("'", "''")}', '{color}',
						(SELECT ""Id"" FROM ""Users"" ORDER BY ""CreatedAt"" LIMIT 1)
					);
				";

				migrationBuilder.Sql(sql);
			}
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
			// Yalnızca bu migrasyon ile eklenenleri kaldırmak için imzalı ada göre sil
			migrationBuilder.Sql("DELETE FROM \"Categories\" WHERE \"Name\" LIKE 'SeededCat-%';");
        }
    }
}
