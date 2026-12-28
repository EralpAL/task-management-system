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
			string[] adjectives = new[] { "Fast", "Slow", "Smart", "Clever", "Creative", "Dynamic", "Quiet", "Strong", "Precise", "Bright", "Simple", "Elegant", "Fresh", "Focused", "Relaxed" };
			string[] nouns = new[] { "Projects", "Tasks", "Notes", "Goals", "Meetings", "Ideas", "Plans", "Reports", "Work", "Tracking", "Checks", "Processes", "Reviews", "Tests", "Improvements" };

			for (int i = 0; i < 20; i++)
			{
				// Generate a name and sequence number
				string name = $"SeededCat-{adjectives[random.Next(adjectives.Length)]}-{nouns[random.Next(nouns.Length)]}-{i + 1}";
				string description = $"Sample category {i + 1}";
				string color = "#" + random.Next(0x1000000).ToString("X6");

				var id = Guid.NewGuid();

				// Assign each category to the earliest user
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
			// Only remove categories with the seed prefix
			migrationBuilder.Sql("DELETE FROM \"Categories\" WHERE \"Name\" LIKE 'SeededCat-%';");
        }
    }
}
