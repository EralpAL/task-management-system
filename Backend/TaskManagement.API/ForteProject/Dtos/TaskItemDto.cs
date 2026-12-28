using System.ComponentModel.DataAnnotations;
using ForteProject.Enums;

namespace ForteProject.Dtos
{
    public class TaskItemDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public Priority Priority { get; set; }
        public Status Status { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        
        // Navigation properties
        public Guid UserId { get; set; }
        public string UserFullName { get; set; } = string.Empty;
        public Guid? CategoryId { get; set; }
        public string? CategoryName { get; set; }
        public string? CategoryColor { get; set; }
        
        // Related data counts
        public int Progress { get; set; }
        public int AttachmentCount { get; set; }
        public int CommentCount { get; set; }
    }

    public class CreateTaskItemDto
    {
        [Required(ErrorMessage = "Title is required")]
        [StringLength(200, ErrorMessage = "Title cannot exceed 200 characters")]
        public string Title { get; set; } = string.Empty;

        [StringLength(1000, ErrorMessage = "Description cannot exceed 1,000 characters")]
        public string? Description { get; set; }

        [Range(1, 5, ErrorMessage = "Priority must be between 1 and 5")]
        public Priority Priority { get; set; } = Priority.Normal;

        public Status Status { get; set; } = Status.Pending;

        public DateTime? DueDate { get; set; }

        public Guid? CategoryId { get; set; }
    }

    public class UpdateTaskItemDto
    {
        public bool ClearDueDate { get; set; }
        public bool ClearCategory { get; set; }
        [StringLength(200, ErrorMessage = "Title cannot exceed 200 characters")]
        public string? Title { get; set; }

        [StringLength(1000, ErrorMessage = "Description cannot exceed 1,000 characters")]
        public string? Description { get; set; }

        [Range(1, 5, ErrorMessage = "Priority must be between 1 and 5")]
        public Priority? Priority { get; set; }

        public Status? Status { get; set; }

        public DateTime? DueDate { get; set; }

        public Guid? CategoryId { get; set; }
    }

    public class TaskFilterDto
    {
        public string? SearchTerm { get; set; }
        public Status? Status { get; set; }
        public Priority? Priority { get; set; }
        public Guid? CategoryId { get; set; }
        public DateTime? DueDateFrom { get; set; }
        public DateTime? DueDateTo { get; set; }
        public bool? IsOverdue { get; set; }
        
        // Pagination
        [Range(1, 1000000)]
        public int Page { get; set; } = 1;
        [Range(1, 100)]
        public int PageSize { get; set; } = 10;
        
        // Sorting
        public string? SortBy { get; set; } = "CreatedAt";
        public string? SortOrder { get; set; } = "desc"; // asc, desc
    }

    public class TaskSummaryDto
    {
        public int TotalTasks { get; set; }
        public int PendingTasks { get; set; }
        public int InProgressTasks { get; set; }
        public int CompletedTasks { get; set; }
        public int CancelledTasks { get; set; }
        public int OverdueTasks { get; set; }
        public int TodayTasks { get; set; }
        public int ThisWeekTasks { get; set; }
        public int HighPriorityTasks { get; set; }
        public int TasksWithAttachments { get; set; }
        public int TasksWithComments { get; set; }
        public double CompletionRate { get; set; }
    }

    public class TaskListResponseDto
    {
        public List<TaskItemDto> Tasks { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
        public bool HasNextPage { get; set; }
        public bool HasPreviousPage { get; set; }
    }
}
