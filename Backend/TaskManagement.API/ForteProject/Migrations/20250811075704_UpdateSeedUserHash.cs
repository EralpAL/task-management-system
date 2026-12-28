using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ForteProject.Migrations
{
    /// <inheritdoc />
    public partial class UpdateSeedUserHash : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                column: "PasswordHash",
                value: "$2a$11$FfGqJYw2nZgYx7sI7r8wKOLx3l0z2Qk5b4eJmXHf3kqKx0v8e5mMa");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                column: "PasswordHash",
                value: "hashedpass");
        }
    }
}
