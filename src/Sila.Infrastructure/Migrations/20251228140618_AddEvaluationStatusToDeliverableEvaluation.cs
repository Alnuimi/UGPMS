using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sila.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddEvaluationStatusToDeliverableEvaluation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "OutboxMessages");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "OutboxMessages");

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "DeliverableEvaluations",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Approved"); // Default existing records to Approved
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Status",
                table: "DeliverableEvaluations");

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "OutboxMessages",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "OutboxMessages",
                type: "datetime2",
                nullable: true);
        }
    }
}
