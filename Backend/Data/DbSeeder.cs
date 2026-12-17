using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Hosting;

namespace Backend.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAdminAsync(IServiceProvider services, IConfiguration config, IHostEnvironment environment)
        {
            var adminUsername = config["SeedAdmin:Username"];
            var adminPassword = config["SeedAdmin:Password"];
            if (string.IsNullOrWhiteSpace(adminUsername) || string.IsNullOrWhiteSpace(adminPassword))
            {
                if (environment.IsDevelopment() &&
                    string.IsNullOrWhiteSpace(adminUsername) &&
                    string.IsNullOrWhiteSpace(adminPassword))
                {
                    services.GetRequiredService<ILoggerFactory>()
                        .CreateLogger(nameof(DbSeeder))
                        .LogWarning("Admin bootstrap skipped in Development because SeedAdmin credentials are not configured.");
                    return;
                }

                throw new InvalidOperationException(
                    "SeedAdmin:Username and SeedAdmin:Password must both be configured. Development skips seeding only when both are absent.");
            }

            var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();
            var db = services.GetRequiredService<ApplicationDbContext>();
            var existing = await userManager.FindByNameAsync(adminUsername);
            if (existing != null)
            {
                var activeAssignment = await db.UserAssignmentHistories
                    .SingleOrDefaultAsync(history =>
                        history.UserId == existing.Id && history.EndedAtUtc == null);
                if (existing.Role == UserRole.SuperAdministrator &&
                    existing.ScopeLevel == ScopeLevel.Mastery &&
                    existing.ScopeProvinceId == null &&
                    existing.ScopeCityId == null &&
                    (activeAssignment == null ||
                     activeAssignment.Role == UserRole.SuperAdministrator &&
                     activeAssignment.ScopeLevel == ScopeLevel.Mastery &&
                     activeAssignment.ScopeProvinceId == null &&
                     activeAssignment.ScopeCityId == null))
                    return;

                await using var transaction = await db.Database.BeginTransactionAsync();
                var changedAt = DateTimeOffset.UtcNow;
                if (activeAssignment != null)
                    activeAssignment.EndedAtUtc = changedAt;

                existing.Role = UserRole.SuperAdministrator;
                existing.ScopeLevel = ScopeLevel.Mastery;
                existing.ScopeProvinceId = null;
                existing.ScopeCityId = null;

                var updateResult = await userManager.UpdateAsync(existing);
                if (!updateResult.Succeeded)
                {
                    var errors = string.Join(", ", updateResult.Errors.Select(e => e.Description));
                    throw new InvalidOperationException($"Failed to promote seed admin to SuperAdministrator: {errors}");
                }

                db.UserAssignmentHistories.Add(new UserAssignmentHistory
                {
                    Id = Guid.NewGuid(),
                    UserId = existing.Id,
                    Role = existing.Role,
                    ScopeLevel = existing.ScopeLevel,
                    StartedAtUtc = changedAt,
                    IsLegacy = false
                });
                await db.SaveChangesAsync();
                await transaction.CommitAsync();
                return;
            }

            var admin = new ApplicationUser
            {
                Id = Guid.NewGuid(),
                UserName = adminUsername,
                Email = $"{adminUsername}@local",
                LastName = "مدیر سیستم",
                Role = UserRole.SuperAdministrator,
                ScopeLevel = ScopeLevel.Mastery,
                EmailConfirmed = true
            };

            db.UserAssignmentHistories.Add(new UserAssignmentHistory
            {
                Id = Guid.NewGuid(),
                UserId = admin.Id,
                Role = admin.Role,
                ScopeLevel = admin.ScopeLevel,
                StartedAtUtc = DateTimeOffset.UtcNow
            });

            var result = await userManager.CreateAsync(admin, adminPassword);
            if (!result.Succeeded)
            {
                db.UserAssignmentHistories.Remove(
                    db.UserAssignmentHistories.Local.Single(history => history.UserId == admin.Id));
                var errors = string.Join(", ", result.Errors.Select(e => e.Description));
                throw new Exception($"Failed to seed admin user: {errors}");
            }
        }
    }
}
