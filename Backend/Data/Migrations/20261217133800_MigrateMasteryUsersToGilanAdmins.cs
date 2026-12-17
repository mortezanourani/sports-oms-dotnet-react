using Backend.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Backend.Data.Migrations
{
    [DbContext(typeof(ApplicationDbContext))]
    [Migration("20261217133800_MigrateMasteryUsersToGilanAdmins")]
    public partial class MigrateMasteryUsersToGilanAdmins : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DO $$
                BEGIN
                    IF (SELECT COUNT(*) FROM provinces WHERE name = 'گیلان') <> 1 THEN
                        RAISE EXCEPTION 'Cannot migrate Mastery users: exactly one province named گیلان must exist.';
                    END IF;
                END $$;

                CREATE TEMP TABLE national_federation_reps ON COMMIT DROP AS
                SELECT users.id
                FROM "AspNetUsers" AS users
                WHERE users.role = 'FederationRep'
                  AND (
                    users.scope_level = 'Mastery'
                    OR EXISTS (
                        SELECT 1
                        FROM federation_positions AS positions
                        JOIN federations ON federations.id = positions.federation_id
                        WHERE positions.user_id = users.id
                          AND federations.level = 'National'
                    )
                  );

                DELETE FROM job_post_assignments
                WHERE user_id IN (SELECT id FROM national_federation_reps);

                DELETE FROM "AspNetUsers"
                WHERE id IN (SELECT id FROM national_federation_reps);

                CREATE TEMP TABLE mastery_users_to_migrate ON COMMIT DROP AS
                SELECT id
                FROM "AspNetUsers"
                WHERE scope_level = 'Mastery';

                DELETE FROM federation_positions AS positions
                USING federations
                WHERE positions.federation_id = federations.id
                  AND federations.level = 'National';

                UPDATE user_assignment_histories AS history
                SET ended_at_utc = NOW()
                FROM mastery_users_to_migrate AS migrated
                WHERE history.user_id = migrated.id
                  AND history.ended_at_utc IS NULL;

                UPDATE "AspNetUsers"
                SET role = 'Admin',
                    scope_level = 'Province',
                    scope_province_id = (SELECT id FROM provinces WHERE name = 'گیلان' LIMIT 1),
                    scope_city_id = NULL
                WHERE id IN (SELECT id FROM mastery_users_to_migrate);

                INSERT INTO user_assignment_histories
                    (id, user_id, role, scope_level, scope_province_id, scope_city_id,
                     started_at_utc, ended_at_utc, is_legacy, changed_by_user_id)
                SELECT gen_random_uuid(), users.id, users.role, users.scope_level,
                       users.scope_province_id, users.scope_city_id,
                       NOW(), NULL, FALSE, NULL
                FROM "AspNetUsers" AS users
                JOIN mastery_users_to_migrate AS migrated ON migrated.id = users.id;
                """);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            throw new NotSupportedException(
                "This migration deletes national FederationRep accounts and replaces user assignments, so it cannot be reversed safely.");
        }
    }
}
