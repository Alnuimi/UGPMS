using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sila.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddTeamCapacityManagement : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "DefaultMaxMembers",
                table: "Departments",
                type: "int",
                nullable: true,
                defaultValue: 5);

            migrationBuilder.CreateTable(
                name: "TeamIncreaseRequests",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TeamId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RequestedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Reason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    RequestedCapacity = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ApprovedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ApprovedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    RejectedBy = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    RejectedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    RejectionReason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    FinalCapacity = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TeamIncreaseRequests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TeamIncreaseRequests_Teams_TeamId",
                        column: x => x.TeamId,
                        principalTable: "Teams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TeamIncreaseRequests_CreatedAt",
                table: "TeamIncreaseRequests",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_TeamIncreaseRequests_RequestedBy",
                table: "TeamIncreaseRequests",
                column: "RequestedBy");

            migrationBuilder.CreateIndex(
                name: "IX_TeamIncreaseRequests_Status",
                table: "TeamIncreaseRequests",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_TeamIncreaseRequests_TeamId",
                table: "TeamIncreaseRequests",
                column: "TeamId");

            migrationBuilder.CreateIndex(
                name: "IX_TeamIncreaseRequests_TeamId_CreatedAt",
                table: "TeamIncreaseRequests",
                columns: new[] { "TeamId", "CreatedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TeamIncreaseRequests");

            migrationBuilder.DropColumn(
                name: "DefaultMaxMembers",
                table: "Departments");
        }
    }
}
