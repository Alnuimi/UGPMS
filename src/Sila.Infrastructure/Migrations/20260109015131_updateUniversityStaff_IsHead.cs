using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sila.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class updateUniversityStaff_IsHead : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsHead",
                table: "UniversityStaff",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsHead",
                table: "UniversityStaff");
        }
    }
}
