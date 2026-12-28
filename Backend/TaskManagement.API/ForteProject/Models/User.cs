using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ForteProject.Models
{
    public class User
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public String Username { get; set; } = null!;
        public String Email { get; set; } = null!;
        public String PasswordHash { get; set; } = null!;
        public String FirstName { get; set; } = null!;
        public String LastName { get; set; } = null!;

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public bool IsActive { get; set; } = true;

        //  Navigpropertyation 
        public ICollection<Category> Categories { get; set; } = new List<Category>();
        public ICollection<TaskComment> Comments { get; set; } = new List<TaskComment>();
        public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
    }
}