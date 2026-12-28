using ForteProject.Dtos;
using ForteProject.Enums;

namespace ForteProject.Services
{
    public interface ITaskService
    {
        // Basic CRUD Operations
        Task<ApiResponseDto<TaskItemDto>> GetTaskByIdAsync(Guid taskId, Guid userId);
        Task<ApiResponseDto<TaskListResponseDto>> GetTasksAsync(TaskFilterDto filterDto, Guid userId);
        Task<ApiResponseDto<TaskItemDto>> CreateTaskAsync(CreateTaskItemDto createTaskItemDto, Guid userId);
        Task<ApiResponseDto<TaskItemDto>> UpdateTaskAsync(Guid taskId, UpdateTaskItemDto updateTaskItemDto, Guid userId);
        Task<ApiResponseDto> DeleteTaskAsync(Guid taskId, Guid userId);

        // Task Status Management
        Task<ApiResponseDto<TaskItemDto>> UpdateTaskStatusAsync(Guid taskId, Status status, Guid userId);
        Task<ApiResponseDto<TaskItemDto>> CompleteTaskAsync(Guid taskId, Guid userId);
        Task<ApiResponseDto<TaskItemDto>> CancelTaskAsync(Guid taskId, Guid userId);
        Task<ApiResponseDto<TaskItemDto>> StartTaskAsync(Guid taskId, Guid userId);

        // Task Priority Management
        Task<ApiResponseDto<TaskItemDto>> UpdateTaskPriorityAsync(Guid taskId, Priority priority, Guid userId);

        // Task Progress Management
        Task<ApiResponseDto<TaskItemDto>> UpdateTaskProgressAsync(Guid taskId, int progress, Guid userId);

        // Task Filtering and Search
        Task<ApiResponseDto<TaskListResponseDto>> SearchTasksAsync(string searchTerm, Guid userId, int page = 1, int pageSize = 10);
        Task<ApiResponseDto<TaskListResponseDto>> GetTasksByStatusAsync(Status status, Guid userId, int page = 1, int pageSize = 10);
        Task<ApiResponseDto<TaskListResponseDto>> GetTasksByPriorityAsync(Priority priority, Guid userId, int page = 1, int pageSize = 10);
        Task<ApiResponseDto<TaskListResponseDto>> GetTasksByCategoryAsync(Guid categoryId, Guid userId, int page = 1, int pageSize = 10);
        Task<ApiResponseDto<TaskListResponseDto>> GetOverdueTasksAsync(Guid userId, int page = 1, int pageSize = 10);
        Task<ApiResponseDto<TaskListResponseDto>> GetTodayTasksAsync(Guid userId);
        Task<ApiResponseDto<TaskListResponseDto>> GetThisWeekTasksAsync(Guid userId);

        // Task Statistics
        Task<ApiResponseDto<TaskSummaryDto>> GetTaskSummaryAsync(Guid userId);
        Task<ApiResponseDto<object>> GetTaskStatisticsByDateRangeAsync(Guid userId, DateTime startDate, DateTime endDate);
        Task<ApiResponseDto<object>> GetTaskStatisticsByPriorityAsync(Guid userId);
        Task<ApiResponseDto<object>> GetTaskStatisticsByCategoryAsync(Guid userId);

        // Task Due Date Management
        Task<ApiResponseDto<TaskItemDto>> SetTaskDueDateAsync(Guid taskId, DateTime? dueDate, Guid userId);
        Task<ApiResponseDto<TaskListResponseDto>> GetTasksDueSoonAsync(Guid userId, int days = 7);

        // Bulk Operations
        Task<ApiResponseDto> BulkUpdateTaskStatusAsync(List<Guid> taskIds, Status status, Guid userId);
        Task<ApiResponseDto> BulkDeleteTasksAsync(List<Guid> taskIds, Guid userId);
        Task<ApiResponseDto> BulkUpdateTaskPriorityAsync(List<Guid> taskIds, Priority priority, Guid userId);

        // Task Attachments
        Task<ApiResponseDto<TaskAttachmentDto>> AddTaskAttachmentAsync(Models.TaskAttachment attachment, Guid userId);
        Task<ApiResponseDto<TaskAttachmentListDto>> GetTaskAttachmentsAsync(Guid taskId, Guid userId);
        Task<Models.TaskAttachment?> GetTaskAttachmentAsync(Guid attachmentId, Guid userId);
        Task<ApiResponseDto> DeleteTaskAttachmentAsync(Guid attachmentId, Guid userId);

        // Task Comments
        Task<ApiResponseDto<TaskCommentDto>> AddTaskCommentAsync(Guid taskId, CreateTaskCommentDto commentDto, Guid userId);
        Task<ApiResponseDto<List<TaskCommentDto>>> GetTaskCommentsAsync(Guid taskId, Guid userId);
        Task<ApiResponseDto<TaskCommentDto>> GetTaskCommentAsync(Guid commentId, Guid userId);
        Task<ApiResponseDto<TaskCommentDto>> UpdateTaskCommentAsync(Guid commentId, UpdateTaskCommentDto commentDto, Guid userId);
        Task<ApiResponseDto> DeleteTaskCommentAsync(Guid commentId, Guid userId);

        // Task Validation
        Task<bool> TaskExistsAsync(Guid taskId);
        Task<bool> UserOwnsTaskAsync(Guid taskId, Guid userId);
    }
} 