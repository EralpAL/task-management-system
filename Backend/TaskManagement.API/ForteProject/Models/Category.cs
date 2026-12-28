using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ForteProject.Models
{
    public class Category
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public string Name { get; set; } = null!;
        public string? Description { get; set; }
        public string Color { get; set; } = "#007bff";

        public Guid UserId { get; set; }                 // Foreign key
        public User User { get; set; } = null!;          // Navigation property

        public DateTime CreatedAt { get; set; }

        // Navigation property: Bu kategoriye ait görevler
        public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
    }
}
