using Microsoft.EntityFrameworkCore;
using ForteProject.Models;
using ForteProject.Enums;

namespace ForteProject.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<TaskItem> TaskItems { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<TaskAttachment> TaskAttachments { get; set; }
        public DbSet<TaskComment> TaskComments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // USER
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Username).IsUnique();
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.Username).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
                entity.Property(e => e.PasswordHash).IsRequired();
                entity.Property(e => e.FirstName).IsRequired().HasMaxLength(50);
                entity.Property(e => e.LastName).IsRequired().HasMaxLength(50);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("NOW()");
                entity.Property(e => e.UpdatedAt).HasDefaultValueSql("NOW()");
                entity.Property(e => e.IsActive).HasDefaultValue(true);
            });

            // CATEGORY
            modelBuilder.Entity<Category>(entity =>
            {
                entity.HasKey(c => c.Id);
                entity.Property(c => c.Name).IsRequired().HasMaxLength(100);
                entity.Property(c => c.Color).HasMaxLength(7).HasDefaultValue("#007bff");
                entity.Property(c => c.Description).HasColumnType("text");
                entity.Property(c => c.CreatedAt).HasDefaultValueSql("NOW()");

                entity.HasOne(c => c.User)
                    .WithMany(u => u.Categories)
                    .HasForeignKey(c => c.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // TASKITEM
            modelBuilder.Entity<TaskItem>(entity =>
            {
                entity.HasKey(t => t.Id);
                entity.Property(t => t.Title).IsRequired().HasMaxLength(200);
                entity.Property(t => t.Description).HasColumnType("text");
                entity.Property(t => t.Priority).HasDefaultValue(Priority.Normal);
                entity.Property(t => t.Status).HasDefaultValue(Status.Pending);
                entity.Property(t => t.CreatedAt).HasDefaultValueSql("NOW()");
                entity.Property(t => t.UpdatedAt).HasDefaultValueSql("NOW()");

                entity.HasOne(t => t.User)
                    .WithMany(u => u.Tasks)
                    .HasForeignKey(t => t.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(t => t.Category)
                    .WithMany(c => c.Tasks)
                    .HasForeignKey(t => t.CategoryId)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            // TASK ATTACHMENTS
            modelBuilder.Entity<TaskAttachment>(entity =>
            {
                entity.HasKey(a => a.Id);
                entity.Property(a => a.FileName).IsRequired();
                entity.Property(a => a.FilePath).IsRequired();
                entity.Property(a => a.FileSize).IsRequired();
                entity.Property(a => a.ContentType).IsRequired();
                entity.Property(a => a.UploadedAt).HasDefaultValueSql("NOW()");

                entity.HasOne(a => a.Task)
                    .WithMany(t => t.Attachments)
                    .HasForeignKey(a => a.TaskId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // TASK COMMENTS
            modelBuilder.Entity<TaskComment>(entity =>
            {
                entity.HasKey(c => c.Id);
                entity.Property(c => c.Comment).IsRequired();
                entity.Property(c => c.CreatedAt).HasDefaultValueSql("NOW()");

                entity.HasOne(c => c.Task)
                    .WithMany(t => t.Comments)
                    .HasForeignKey(c => c.TaskId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(c => c.User)
                    .WithMany(u => u.Comments)
                    .HasForeignKey(c => c.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Seed data – fix dynamic DateTime values!
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    Username = "demouser",
                    Email = "demo@forte.local",
                    PasswordHash = "$2a$11$FfGqJYw2nZgYx7sI7r8wKOLx3l0z2Qk5b4eJmXHf3kqKx0v8e5mMa",
                    FirstName = "Demo",
                    LastName = "User",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = false
                }
            );
        }
    }
}
