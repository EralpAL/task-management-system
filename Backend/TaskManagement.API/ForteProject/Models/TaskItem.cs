using ForteProject.Enums;

namespace ForteProject.Models
{
    public class TaskItem
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public string Title { get; set; } = null!;

        public int Progress { get; set; } = 0; // Percentage from 0 to 100
        public string? Description { get; set; }

        public Priority Priority { get; set; } = Priority.Low;
        public Status Status { get; set; } = Status.Pending;

        public DateTime? DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        // Foreign Keys
        public Guid UserId { get; set; }
        public User User { get; set; } = null!;

        public Guid? CategoryId { get; set; }
        public Category? Category { get; set; }

        // Navigation Properties
        public ICollection<TaskAttachment> Attachments { get; set; } = new List<TaskAttachment>();
        public ICollection<TaskComment> Comments { get; set; } = new List<TaskComment>();
    }
}
