using System;

namespace ForteProject.Models
{
    public class TaskComment
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Comment { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public bool IsActive { get; set; } = true;

        // FK: Which User wrote it?
        public Guid UserId { get; set; }
        public User User { get; set; } = null!;

        // FK: Which Task this comment belongs to?
        public Guid TaskId { get; set; }
        public TaskItem Task { get; set; } = null!;
    }
}
