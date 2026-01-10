using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sila.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class updateDefaultMaxMember : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<int>(
                name: "MaxMembers",
                table: "Teams",
                type: "int",
                nullable: false,
                defaultValue: 1,
                oldClrType: typeof(int),
                oldType: "int"
            );
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
             migrationBuilder.AlterColumn<int>(
                name: "MaxMembers",
                table: "Teams",
                type: "int",
                nullable: false,
                defaultValue: 4, // القيمة القديمة
                oldClrType: typeof(int),
                oldType: "int"
            );     
        }
    }
}
