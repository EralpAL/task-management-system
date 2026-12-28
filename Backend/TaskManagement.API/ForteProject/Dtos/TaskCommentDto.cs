using System.ComponentModel.DataAnnotations;

namespace ForteProject.Dtos
{
    public class TaskCommentDto
    {
        public Guid Id { get; set; }
        public Guid TaskId { get; set; }
        public Guid UserId { get; set; }
        public string UserFullName { get; set; } = string.Empty;
        public string Comment { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        
        // Helper properties
        public string TimeAgo { get; set; } = string.Empty;
        public bool CanEdit { get; set; }
        public bool CanDelete { get; set; }
    }

    public class CreateTaskCommentDto
    {
        [Required(ErrorMessage = "Task ID is required")]
        public Guid TaskId { get; set; }

        [Required(ErrorMessage = "Comment is required")]
        [StringLength(1000, ErrorMessage = "Comment cannot exceed 1,000 characters")]
        public string Comment { get; set; } = string.Empty;
    }

    public class UpdateTaskCommentDto
    {
        [Required(ErrorMessage = "Comment is required")]
        [StringLength(1000, ErrorMessage = "Comment cannot exceed 1,000 characters")]
        public string Comment { get; set; } = string.Empty;
    }

    public class TaskCommentListDto
    {
        public List<TaskCommentDto> Comments { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
        public bool HasNextPage { get; set; }
        public bool HasPreviousPage { get; set; }
    }
}
