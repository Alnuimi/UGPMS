using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sila.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddDiscussionSystemAndRooms : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ApprovedAt",
                table: "DiscussionCommittees",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ApprovedBy",
                table: "DiscussionCommittees",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CancellationReason",
                table: "DiscussionCommittees",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ChangedAt",
                table: "DiscussionCommittees",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ChangedBy",
                table: "DiscussionCommittees",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ProposedBy",
                table: "DiscussionCommittees",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "RoomId",
                table: "DiscussionCommittees",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "DiscussionCommittees",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Proposed");

            migrationBuilder.CreateTable(
                name: "Rooms",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Location = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    Capacity = table.Column<int>(type: "int", nullable: false),
                    AvailableFrom = table.Column<TimeSpan>(type: "time", nullable: true),
                    AvailableTo = table.Column<TimeSpan>(type: "time", nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValue: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Rooms", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DiscussionCommittees_RoomId",
                table: "DiscussionCommittees",
                column: "RoomId");

            migrationBuilder.CreateIndex(
                name: "IX_DiscussionCommittees_ScheduledDate",
                table: "DiscussionCommittees",
                column: "ScheduledDate");

            migrationBuilder.CreateIndex(
                name: "IX_DiscussionCommittees_Status",
                table: "DiscussionCommittees",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_Rooms_IsActive",
                table: "Rooms",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_Rooms_Name",
                table: "Rooms",
                column: "Name");

            migrationBuilder.AddForeignKey(
                name: "FK_DiscussionCommittees_Rooms_RoomId",
                table: "DiscussionCommittees",
                column: "RoomId",
                principalTable: "Rooms",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_DiscussionCommittees_Rooms_RoomId",
                table: "DiscussionCommittees");

            migrationBuilder.DropTable(
                name: "Rooms");

            migrationBuilder.DropIndex(
                name: "IX_DiscussionCommittees_RoomId",
                table: "DiscussionCommittees");

            migrationBuilder.DropIndex(
                name: "IX_DiscussionCommittees_ScheduledDate",
                table: "DiscussionCommittees");

            migrationBuilder.DropIndex(
                name: "IX_DiscussionCommittees_Status",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "ApprovedAt",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "ApprovedBy",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "CancellationReason",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "ChangedAt",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "ChangedBy",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "ProposedBy",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "RoomId",
                table: "DiscussionCommittees");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "DiscussionCommittees");
        }
    }
}
