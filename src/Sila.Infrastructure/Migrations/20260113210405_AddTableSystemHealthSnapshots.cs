using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sila.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddTableSystemHealthSnapshots : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "SystemHealthSnapshots",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CapturedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    ActiveUsers = table.Column<int>(type: "int", nullable: false),
                    DailyOperations = table.Column<int>(type: "int", nullable: false),
                    CriticalErrors = table.Column<int>(type: "int", nullable: false),
                    AverageResponseTime = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SystemHealthSnapshots", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SystemHealthSnapshots");
        }
    }
}
