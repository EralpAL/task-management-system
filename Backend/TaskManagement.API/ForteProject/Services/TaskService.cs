using Microsoft.EntityFrameworkCore;
using ForteProject.Mapping;
using ForteProject.Data;
using ForteProject.Models;
using ForteProject.Dtos;
using ForteProject.Enums;

namespace ForteProject.Services
{
    public class TaskService : ITaskService
    {
        private readonly ApplicationDbContext _context;

        public TaskService(ApplicationDbContext context)
        {
            _context = context;
        }

        // BASIC CRUD OPERATIONS
        public async Task<ApiResponseDto<TaskItemDto>> GetTaskByIdAsync(Guid taskId, Guid userId)
        {
            try
            {
                var task = await _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.UserId == userId);

                if (task == null)
                {
                    return ApiResponseDto<TaskItemDto>.ErrorResult("Görev bulunamadı");
                }

                var taskDto = MappingProfile.ToTaskItemDto(task);
                return ApiResponseDto<TaskItemDto>.SuccessResult(taskDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskItemDto>.ErrorResult("Görev alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetTasksAsync(TaskFilterDto filterDto, Guid userId)
        {
            try
            {
                var query = _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .Where(t => t.UserId == userId);

                // Apply filters
                if (filterDto.Status.HasValue)
                    query = query.Where(t => t.Status == filterDto.Status.Value);

                if (filterDto.Priority.HasValue)
                    query = query.Where(t => t.Priority == filterDto.Priority.Value);

                if (filterDto.CategoryId.HasValue)
                    query = query.Where(t => t.CategoryId == filterDto.CategoryId.Value);

                if (!string.IsNullOrEmpty(filterDto.SearchTerm))
                    query = query.Where(t => t.Title.Contains(filterDto.SearchTerm) || 
                                           (t.Description != null && t.Description.Contains(filterDto.SearchTerm)));

                if (filterDto.DueDateFrom.HasValue)
                    query = query.Where(t => t.DueDate >= filterDto.DueDateFrom.Value);

                if (filterDto.DueDateTo.HasValue)
                    query = query.Where(t => t.DueDate <= filterDto.DueDateTo.Value);

                if (filterDto.IsOverdue is bool overdue)
                {
                    var today = DateTime.UtcNow.Date;
                    query = query.Where(t => (t.DueDate.HasValue && t.DueDate.Value < today &&
                        t.Status != Status.Completed && t.Status != Status.Canceled) == overdue);
                }

                // Apply sorting
                query = ApplySorting(query, filterDto.SortBy, filterDto.SortOrder);

                var totalCount = await query.CountAsync();
                var tasks = await query
                    .Skip((filterDto.Page - 1) * filterDto.PageSize)
                    .Take(filterDto.PageSize)
                    .ToListAsync();

                var taskDtos = tasks.Select(MappingProfile.ToTaskItemDto).ToList();

                var response = new TaskListResponseDto
                {
                    Tasks = taskDtos,
                    TotalCount = totalCount,
                    Page = filterDto.Page,
                    PageSize = filterDto.PageSize,
                    TotalPages = (int)Math.Ceiling((double)totalCount / filterDto.PageSize)
                };

                return ApiResponseDto<TaskListResponseDto>.SuccessResult(response);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskListResponseDto>.ErrorResult("Görevler alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<TaskItemDto>> CreateTaskAsync(CreateTaskItemDto createTaskItemDto, Guid userId)
        {
            try
            {
                // Validate category if provided
                if (createTaskItemDto.CategoryId.HasValue)
                {
                    var categoryExists = await _context.Categories
                        .AnyAsync(c => c.Id == createTaskItemDto.CategoryId.Value && c.UserId == userId);

                    if (!categoryExists)
                    {
                        return ApiResponseDto<TaskItemDto>.ErrorResult("Seçilen kategori bulunamadı veya size ait değil");
                    }
                }

                var task = MappingProfile.ToTaskItem(createTaskItemDto);
                task.Id = Guid.NewGuid();
                task.UserId = userId;
                task.CreatedAt = DateTime.UtcNow;
                task.UpdatedAt = DateTime.UtcNow;

                if (task.Status == Status.Completed) task.CompletedAt = DateTime.UtcNow;
                _context.TaskItems.Add(task);
                await _context.SaveChangesAsync();

                // Get created task with relations
                var createdTask = await _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .FirstAsync(t => t.Id == task.Id);

                var taskDto = MappingProfile.ToTaskItemDto(createdTask);
                return ApiResponseDto<TaskItemDto>.SuccessResult(taskDto, "Görev başarıyla oluşturuldu");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskItemDto>.ErrorResult("Görev oluşturulurken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<TaskItemDto>> UpdateTaskAsync(Guid taskId, UpdateTaskItemDto updateTaskItemDto, Guid userId)
        {
            try
            {
                var task = await _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.UserId == userId);

                if (task == null)
                {
                    return ApiResponseDto<TaskItemDto>.ErrorResult("Görev bulunamadı");
                }

                // Validate category if provided
                if (updateTaskItemDto.CategoryId.HasValue)
                {
                    var categoryExists = await _context.Categories
                        .AnyAsync(c => c.Id == updateTaskItemDto.CategoryId.Value && c.UserId == userId);

                    if (!categoryExists)
                    {
                        return ApiResponseDto<TaskItemDto>.ErrorResult("Seçilen kategori bulunamadı veya size ait değil");
                    }
                }

                // Update fields
                MappingProfile.Apply(updateTaskItemDto, task);
                if (updateTaskItemDto.ClearDueDate) task.DueDate = null;
                if (updateTaskItemDto.ClearCategory) task.CategoryId = null;
                task.UpdatedAt = DateTime.UtcNow;

                // Handle status change
                if (task.Status == Status.Completed && task.CompletedAt == null)
                {
                    task.CompletedAt = DateTime.UtcNow;
                }
                else if (task.Status != Status.Completed)
                {
                    task.CompletedAt = null;
                }

                await _context.SaveChangesAsync();

                var taskDto = MappingProfile.ToTaskItemDto(task);
                return ApiResponseDto<TaskItemDto>.SuccessResult(taskDto, "Görev başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskItemDto>.ErrorResult("Görev güncellenirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto> DeleteTaskAsync(Guid taskId, Guid userId)
        {
            try
            {
                var task = await _context.TaskItems
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.UserId == userId);

                if (task == null)
                {
                    return ApiResponseDto.ErrorResult("Görev bulunamadı");
                }

                _context.TaskItems.Remove(task);
                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("Görev başarıyla silindi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Görev silinirken hata oluştu");
            }
        }

        // STATUS MANAGEMENT
        public async Task<ApiResponseDto<TaskItemDto>> UpdateTaskStatusAsync(Guid taskId, Status status, Guid userId)
        {
            try
            {
                var task = await _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.UserId == userId);

                if (task == null)
                {
                    return ApiResponseDto<TaskItemDto>.ErrorResult("Görev bulunamadı");
                }

                task.Status = status;
                task.UpdatedAt = DateTime.UtcNow;

                if (status == Status.Completed)
                {
                    task.CompletedAt = DateTime.UtcNow;
                }
                else
                {
                    task.CompletedAt = null;
                }

                await _context.SaveChangesAsync();

                var taskDto = MappingProfile.ToTaskItemDto(task);
                return ApiResponseDto<TaskItemDto>.SuccessResult(taskDto, "Görev durumu başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskItemDto>.ErrorResult("Görev durumu güncellenirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<TaskItemDto>> CompleteTaskAsync(Guid taskId, Guid userId)
        {
            return await UpdateTaskStatusAsync(taskId, Status.Completed, userId);
        }

        public async Task<ApiResponseDto<TaskItemDto>> CancelTaskAsync(Guid taskId, Guid userId)
        {
            return await UpdateTaskStatusAsync(taskId, Status.Canceled, userId);
        }

        public async Task<ApiResponseDto<TaskItemDto>> StartTaskAsync(Guid taskId, Guid userId)
        {
            return await UpdateTaskStatusAsync(taskId, Status.InProgress, userId);
        }

        public async Task<ApiResponseDto<TaskItemDto>> UpdateTaskPriorityAsync(Guid taskId, Priority priority, Guid userId)
        {
            try
            {
                var task = await _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.UserId == userId);

                if (task == null)
                {
                    return ApiResponseDto<TaskItemDto>.ErrorResult("Görev bulunamadı");
                }

                task.Priority = priority;
                task.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var taskDto = MappingProfile.ToTaskItemDto(task);
                return ApiResponseDto<TaskItemDto>.SuccessResult(taskDto, "Görev önceliği başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskItemDto>.ErrorResult("Görev önceliği güncellenirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<TaskItemDto>> UpdateTaskProgressAsync(Guid taskId, int progress, Guid userId)
        {
            try
            {
                var task = await _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.UserId == userId);

                if (task == null)
                {
                    return ApiResponseDto<TaskItemDto>.ErrorResult("Görev bulunamadı");
                }

                // Progress değerini 0-100 aralığında sınırla
                task.Progress = Math.Clamp(progress, 0, 100);
                task.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var taskDto = MappingProfile.ToTaskItemDto(task);
                return ApiResponseDto<TaskItemDto>.SuccessResult(taskDto, "Görev ilerleme yüzdesi başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskItemDto>.ErrorResult("Görev ilerleme yüzdesi güncellenirken hata oluştu");
            }
        }

        // SEARCH AND FILTERING
        public async Task<ApiResponseDto<TaskListResponseDto>> SearchTasksAsync(string searchTerm, Guid userId, int page = 1, int pageSize = 10)
        {
            var filterDto = new TaskFilterDto
            {
                SearchTerm = searchTerm,
                Page = page,
                PageSize = pageSize
            };
            return await GetTasksAsync(filterDto, userId);
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetTasksByStatusAsync(Status status, Guid userId, int page = 1, int pageSize = 10)
        {
            var filterDto = new TaskFilterDto
            {
                Status = status,
                Page = page,
                PageSize = pageSize
            };
            return await GetTasksAsync(filterDto, userId);
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetTasksByPriorityAsync(Priority priority, Guid userId, int page = 1, int pageSize = 10)
        {
            var filterDto = new TaskFilterDto
            {
                Priority = priority,
                Page = page,
                PageSize = pageSize
            };
            return await GetTasksAsync(filterDto, userId);
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetTasksByCategoryAsync(Guid categoryId, Guid userId, int page = 1, int pageSize = 10)
        {
            var filterDto = new TaskFilterDto
            {
                CategoryId = categoryId,
                Page = page,
                PageSize = pageSize
            };
            return await GetTasksAsync(filterDto, userId);
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetOverdueTasksAsync(Guid userId, int page = 1, int pageSize = 10)
        {
            var filterDto = new TaskFilterDto
            {
                IsOverdue = true,
                Page = page,
                PageSize = pageSize
            };
            return await GetTasksAsync(filterDto, userId);
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetTodayTasksAsync(Guid userId)
        {
            var today = DateTime.UtcNow.Date;
            var filterDto = new TaskFilterDto
            {
                DueDateFrom = today,
                DueDateTo = today.AddDays(1).AddTicks(-10),
                Page = 1,
                PageSize = 100
            };
            return await GetTasksAsync(filterDto, userId);
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetThisWeekTasksAsync(Guid userId)
        {
            var today = DateTime.UtcNow.Date;
            var startOfWeek = today.AddDays(-(int)today.DayOfWeek);
            var endOfWeek = startOfWeek.AddDays(7).AddTicks(-10);

            var filterDto = new TaskFilterDto
            {
                DueDateFrom = startOfWeek,
                DueDateTo = endOfWeek,
                Page = 1,
                PageSize = 100
            };
            return await GetTasksAsync(filterDto, userId);
        }

        // STATISTICS
        public async Task<ApiResponseDto<TaskSummaryDto>> GetTaskSummaryAsync(Guid userId)
        {
            try
            {
                var today = DateTime.UtcNow.Date;
                var tomorrow = today.AddDays(1);
                var weekStart = today.AddDays(-(int)today.DayOfWeek);
                var weekEnd = weekStart.AddDays(7);
                var summary = await _context.TaskItems
                    .Where(t => t.UserId == userId)
                    .GroupBy(t => t.UserId)
                    .Select(tasks => new TaskSummaryDto
                    {
                        TotalTasks = tasks.Count(),
                        CompletedTasks = tasks.Count(t => t.Status == Status.Completed),
                        PendingTasks = tasks.Count(t => t.Status == Status.Pending),
                        InProgressTasks = tasks.Count(t => t.Status == Status.InProgress),
                        CancelledTasks = tasks.Count(t => t.Status == Status.Canceled),
                        OverdueTasks = tasks.Count(t => t.DueDate < today &&
                            t.Status != Status.Completed && t.Status != Status.Canceled),
                        TodayTasks = tasks.Count(t => t.DueDate >= today && t.DueDate < tomorrow),
                        ThisWeekTasks = tasks.Count(t => t.DueDate >= weekStart && t.DueDate < weekEnd),
                        HighPriorityTasks = tasks.Count(t => t.Priority >= Priority.High),
                        TasksWithAttachments = tasks.Count(t => t.Attachments.Any()),
                        TasksWithComments = tasks.Count(t => t.Comments.Any(c => c.IsActive))
                    }).SingleOrDefaultAsync() ?? new TaskSummaryDto();
                if (summary.TotalTasks > 0)
                    summary.CompletionRate = 100.0 * summary.CompletedTasks / summary.TotalTasks;

                return ApiResponseDto<TaskSummaryDto>.SuccessResult(summary);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskSummaryDto>.ErrorResult("Görev özeti alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<object>> GetTaskStatisticsByDateRangeAsync(Guid userId, DateTime startDate, DateTime endDate)
        {
            // Placeholder implementation
            await Task.Delay(1);
            return ApiResponseDto<object>.SuccessResult(new { Message = "İstatistikler yakında eklenecek" });
        }

        public async Task<ApiResponseDto<object>> GetTaskStatisticsByPriorityAsync(Guid userId)
        {
            // Placeholder implementation
            await Task.Delay(1);
            return ApiResponseDto<object>.SuccessResult(new { Message = "İstatistikler yakında eklenecek" });
        }

        public async Task<ApiResponseDto<object>> GetTaskStatisticsByCategoryAsync(Guid userId)
        {
            // Placeholder implementation
            await Task.Delay(1);
            return ApiResponseDto<object>.SuccessResult(new { Message = "İstatistikler yakında eklenecek" });
        }

        // DUE DATE MANAGEMENT
        public async Task<ApiResponseDto<TaskItemDto>> SetTaskDueDateAsync(Guid taskId, DateTime? dueDate, Guid userId)
        {
            try
            {
                var task = await _context.TaskItems
                    .Include(t => t.User)
                    .Include(t => t.Category)
                    .Include(t => t.Attachments)
                    .Include(t => t.Comments)
                    .FirstOrDefaultAsync(t => t.Id == taskId && t.UserId == userId);

                if (task == null)
                {
                    return ApiResponseDto<TaskItemDto>.ErrorResult("Görev bulunamadı");
                }

                task.DueDate = dueDate;
                task.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                var taskDto = MappingProfile.ToTaskItemDto(task);
                return ApiResponseDto<TaskItemDto>.SuccessResult(taskDto, "Görev bitiş tarihi başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<TaskItemDto>.ErrorResult("Görev bitiş tarihi güncellenirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<TaskListResponseDto>> GetTasksDueSoonAsync(Guid userId, int days = 7)
        {
            var today = DateTime.UtcNow.Date;
            var futureDate = today.AddDays(days);

            var filterDto = new TaskFilterDto
            {
                DueDateFrom = today,
                DueDateTo = futureDate,
                Page = 1,
                PageSize = 100
            };
            return await GetTasksAsync(filterDto, userId);
        }

        // BULK OPERATIONS - Placeholder implementations
        public async Task<ApiResponseDto> BulkUpdateTaskStatusAsync(List<Guid> taskIds, Status status, Guid userId)
        {
            await Task.Delay(1);
            return ApiResponseDto.SuccessResult("Bulk operations yakında eklenecek");
        }

        public async Task<ApiResponseDto> BulkDeleteTasksAsync(List<Guid> taskIds, Guid userId)
        {
            await Task.Delay(1);
            return ApiResponseDto.SuccessResult("Bulk operations yakında eklenecek");
        }

        public async Task<ApiResponseDto> BulkUpdateTaskPriorityAsync(List<Guid> taskIds, Priority priority, Guid userId)
        {
            await Task.Delay(1);
            return ApiResponseDto.SuccessResult("Bulk operations yakında eklenecek");
        }

        // ATTACHMENT METHODS - Placeholder implementations
        public async Task<ApiResponseDto<TaskAttachmentDto>> AddTaskAttachmentAsync(TaskAttachment attachment, Guid userId)
        {
            await Task.Delay(1);
            return ApiResponseDto<TaskAttachmentDto>.ErrorResult("Attachment functionality yakında eklenecek");
        }

        public async Task<ApiResponseDto<TaskAttachmentListDto>> GetTaskAttachmentsAsync(Guid taskId, Guid userId)
        {
            var owns = await _context.TaskItems.AnyAsync(t => t.Id == taskId && t.UserId == userId);
            if (!owns) return ApiResponseDto<TaskAttachmentListDto>.ErrorResult("Görev bulunamadı veya size ait değil");
            var attachments = await _context.TaskAttachments
                .Where(a => a.TaskId == taskId)
                .OrderByDescending(a => a.UploadedAt)
                .ToListAsync();
            var dto = new TaskAttachmentListDto
            {
                Attachments = attachments.Select(MappingProfile.ToTaskAttachmentDto).ToList(),
                TotalCount = attachments.Count,
                TotalSize = attachments.Sum(a => a.FileSize)
            };
            return ApiResponseDto<TaskAttachmentListDto>.SuccessResult(dto);
        }

        public async Task<TaskAttachment?> GetTaskAttachmentAsync(Guid attachmentId, Guid userId)
        {
            return await _context.TaskAttachments
                .Include(a => a.Task)
                .FirstOrDefaultAsync(a => a.Id == attachmentId && a.Task.UserId == userId);
        }

        public async Task<ApiResponseDto> DeleteTaskAttachmentAsync(Guid attachmentId, Guid userId)
        {
            var attachment = await _context.TaskAttachments
                .Include(a => a.Task)
                .FirstOrDefaultAsync(a => a.Id == attachmentId && a.Task.UserId == userId);
            if (attachment == null) return ApiResponseDto.ErrorResult("Dosya bulunamadı veya yetki yok");
            _context.TaskAttachments.Remove(attachment);
            await _context.SaveChangesAsync();
            return ApiResponseDto.SuccessResult("Dosya silindi");
        }

        // COMMENT METHODS
        public async Task<ApiResponseDto<TaskCommentDto>> AddTaskCommentAsync(Guid taskId, CreateTaskCommentDto commentDto, Guid userId)
        {
            var owns = await _context.TaskItems.AnyAsync(t => t.Id == taskId && t.UserId == userId);
            if (!owns) return ApiResponseDto<TaskCommentDto>.ErrorResult("Görev bulunamadı veya size ait değil");
            var entity = new TaskComment
            {
                Id = Guid.NewGuid(), TaskId = taskId, UserId = userId,
                Comment = commentDto.Comment, CreatedAt = DateTime.UtcNow, IsActive = true
            };
            _context.TaskComments.Add(entity);
            await _context.SaveChangesAsync();
            entity = await _context.TaskComments.Include(c => c.User).FirstAsync(c => c.Id == entity.Id);
            var dto = MappingProfile.ToTaskCommentDto(entity);
            dto.CanEdit = true; dto.CanDelete = true;
            return ApiResponseDto<TaskCommentDto>.SuccessResult(dto, "Yorum eklendi");
        }

        public async Task<ApiResponseDto<List<TaskCommentDto>>> GetTaskCommentsAsync(Guid taskId, Guid userId)
        {
            var owns = await _context.TaskItems.AnyAsync(t => t.Id == taskId && t.UserId == userId);
            if (!owns) return ApiResponseDto<List<TaskCommentDto>>.ErrorResult("Görev bulunamadı veya size ait değil");
            var comments = await _context.TaskComments
                .Include(c => c.User)
                .Where(c => c.TaskId == taskId && c.IsActive)
                .OrderByDescending(c => c.CreatedAt)
                .ToListAsync();
            var list = comments.Select(MappingProfile.ToTaskCommentDto).ToList();
            foreach (var dto in list)
            {
                var c = comments.First(x => x.Id == dto.Id);
                dto.CanEdit = c.UserId == userId; dto.CanDelete = c.UserId == userId;
            }
            return ApiResponseDto<List<TaskCommentDto>>.SuccessResult(list);
        }

        public async Task<ApiResponseDto<TaskCommentDto>> GetTaskCommentAsync(Guid commentId, Guid userId)
        {
            var c = await _context.TaskComments.Include(x => x.User).Include(x => x.Task)
                .FirstOrDefaultAsync(x => x.Id == commentId && x.Task.UserId == userId && x.IsActive);
            if (c == null) return ApiResponseDto<TaskCommentDto>.ErrorResult("Yorum bulunamadı");
            var dto = MappingProfile.ToTaskCommentDto(c);
            dto.CanEdit = c.UserId == userId; dto.CanDelete = c.UserId == userId;
            return ApiResponseDto<TaskCommentDto>.SuccessResult(dto);
        }

        public async Task<ApiResponseDto<TaskCommentDto>> UpdateTaskCommentAsync(Guid commentId, UpdateTaskCommentDto commentDto, Guid userId)
        {
            var c = await _context.TaskComments.AsTracking()
                .Include(x => x.Task).Include(x => x.User)
                .FirstOrDefaultAsync(x => x.Id == commentId && x.UserId == userId && x.IsActive);
            if (c == null) return ApiResponseDto<TaskCommentDto>.ErrorResult("Yorum bulunamadı veya yetki yok");
            c.Comment = commentDto.Comment;
            await _context.SaveChangesAsync();
            var dto = MappingProfile.ToTaskCommentDto(c);
            dto.CanEdit = true; dto.CanDelete = true;
            return ApiResponseDto<TaskCommentDto>.SuccessResult(dto, "Yorum güncellendi");
        }

        public async Task<ApiResponseDto> DeleteTaskCommentAsync(Guid commentId, Guid userId)
        {
            var c = await _context.TaskComments.AsTracking()
                .FirstOrDefaultAsync(x => x.Id == commentId && x.UserId == userId && x.IsActive);
            if (c == null) return ApiResponseDto.ErrorResult("Yorum bulunamadı veya yetki yok");
            c.IsActive = false;
            await _context.SaveChangesAsync();
            return ApiResponseDto.SuccessResult("Yorum silindi");
        }

        // VALIDATION
        public async Task<bool> TaskExistsAsync(Guid taskId)
        {
            return await _context.TaskItems.AnyAsync(t => t.Id == taskId);
        }

        public async Task<bool> UserOwnsTaskAsync(Guid taskId, Guid userId)
        {
            return await _context.TaskItems.AnyAsync(t => t.Id == taskId && t.UserId == userId);
        }

        // UTILITY METHODS
        private static IQueryable<TaskItem> ApplySorting(IQueryable<TaskItem> query, string? sortBy, string? sortOrder)
        {
            if (string.IsNullOrEmpty(sortBy))
                sortBy = "CreatedAt";

            var isDescending = sortOrder?.ToLower() == "desc";

            return sortBy.ToLower() switch
            {
                "title" => isDescending ? query.OrderByDescending(t => t.Title) : query.OrderBy(t => t.Title),
                "priority" => isDescending ? query.OrderByDescending(t => t.Priority) : query.OrderBy(t => t.Priority),
                "status" => isDescending ? query.OrderByDescending(t => t.Status) : query.OrderBy(t => t.Status),
                "duedate" => isDescending ? query.OrderByDescending(t => t.DueDate) : query.OrderBy(t => t.DueDate),
                "updatedat" => isDescending ? query.OrderByDescending(t => t.UpdatedAt) : query.OrderBy(t => t.UpdatedAt),
                _ => isDescending ? query.OrderByDescending(t => t.CreatedAt).ThenBy(t => t.Id) : query.OrderBy(t => t.CreatedAt).ThenBy(t => t.Id)
            };
        }
    }
}
