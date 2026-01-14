using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sila.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class updateOutBoxMessageDateTimeToOffset : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<DateTimeOffset>(
                name: "OccurredOn",
                table: "OutboxMessages",
                type: "datetimeoffset",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldNullable: false);
            
            migrationBuilder.AlterColumn<DateTimeOffset>(
                name: "ProcessedOn",
                table: "OutboxMessages",
                type: "datetimeoffset",
                nullable: true,
                oldClrType: typeof(DateTime),
                oldType: "datetime2",
                oldNullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<DateTimeOffset>(
                name: "OccurredOn",
                table: "OutboxMessages",
                type: "datetime2",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "datetimeoffset",
                oldNullable: false);
            
            migrationBuilder.AlterColumn<DateTimeOffset>(
                name: "ProcessedOn",
                table: "OutboxMessages",
                type: "datetime2",
                nullable: true,
                oldClrType: typeof(DateTime),
                oldType: "datetimeoffset",
                oldNullable: true);
        }
    }
}
