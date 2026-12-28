using ForteProject.Models;
using ForteProject.Dtos;

namespace ForteProject.Mapping
{
    public static class MappingProfile
    {
        public static User ToUser(CreateUserDto x) => new()
        {
            FirstName = x.FirstName,
            LastName = x.LastName,
            Username = x.Username,
            Email = x.Email,
            IsActive = true
        };

        public static void Apply(UpdateUserDto dto, User target)
        {
            target.FirstName = dto.FirstName ?? target.FirstName;
            target.LastName = dto.LastName ?? target.LastName;
            target.Username = dto.Username ?? target.Username;
            target.Email = dto.Email ?? target.Email;
            target.IsActive = dto.IsActive ?? target.IsActive;
            target.UpdatedAt = DateTime.UtcNow;
        }

        public static Category ToCategory(CreateCategoryDto x) => new()
        {
            Name = x.Name,
            Color = x.Color,
            Description = x.Description
        };

        public static void Apply(UpdateCategoryDto dto, Category target)
        {
            target.Name = dto.Name ?? target.Name;
            target.Color = dto.Color ?? target.Color;
            target.Description = dto.Description ?? target.Description;
        }

        public static TaskItem ToTaskItem(CreateTaskItemDto x) => new()
        {
            Title = x.Title,
            Description = x.Description,
            DueDate = x.DueDate,
            CategoryId = x.CategoryId,
            Priority = x.Priority,
            Status = x.Status
        };

        public static void Apply(UpdateTaskItemDto dto, TaskItem target)
        {
            target.Title = dto.Title ?? target.Title;
            target.Description = dto.Description ?? target.Description;
            target.DueDate = dto.DueDate ?? target.DueDate;
            target.CategoryId = dto.CategoryId ?? target.CategoryId;
            target.Priority = dto.Priority ?? target.Priority;
            target.Status = dto.Status ?? target.Status;
        }

        public static UserDto ToUserDto(User x) => new()
        {
            Id = x.Id,
            FirstName = x.FirstName,
            LastName = x.LastName,
            Email = x.Email,
            Username = x.Username,
            CreatedAt = x.CreatedAt,
            UpdatedAt = x.UpdatedAt,
            IsActive = x.IsActive
        };

        public static CategoryDto ToCategoryDto(Category x) => new()
        {
            Id = x.Id,
            Name = x.Name,
            Description = x.Description,
            UserId = x.UserId,
            Color = x.Color,
            CreatedAt = x.CreatedAt,
            TaskCount = x.Tasks.Count
        };

        public static CategoryWithTasksDto ToCategoryWithTasksDto(Category x) => new()
        {
            Id = x.Id,
            Name = x.Name,
            Description = x.Description,
            UserId = x.UserId,
            Color = x.Color,
            CreatedAt = x.CreatedAt,
            TaskCount = x.Tasks.Count,
            Tasks = x.Tasks.Select(ToTaskItemDto).ToList()
        };

        public static TaskItemDto ToTaskItemDto(TaskItem x) => new()
        {
            Id = x.Id,
            Title = x.Title,
            Description = x.Description,
            Progress = x.Progress,
            Priority = x.Priority,
            Status = x.Status,
            DueDate = x.DueDate,
            CompletedAt = x.CompletedAt,
            CreatedAt = x.CreatedAt,
            UpdatedAt = x.UpdatedAt,
            UserId = x.UserId,
            CategoryId = x.CategoryId,
            CategoryName = x.Category?.Name,
            CategoryColor = x.Category?.Color,
            UserFullName = $"{x.User?.FirstName} {x.User?.LastName}".Trim(),
            AttachmentCount = x.Attachments.Count,
            CommentCount = x.Comments.Count(c => c.IsActive)
        };

        public static TaskCommentDto ToTaskCommentDto(TaskComment x) => new()
        {
            Id = x.Id,
            TaskId = x.TaskId,
            UserId = x.UserId,
            Comment = x.Comment,
            CreatedAt = x.CreatedAt,
            UserFullName = $"{x.User?.FirstName} {x.User?.LastName}".Trim(),
            TimeAgo = GetTimeAgo(x.CreatedAt)
        };

        public static TaskAttachmentDto ToTaskAttachmentDto(TaskAttachment x) => new()
        {
            Id = x.Id,
            TaskId = x.TaskId,
            FileName = x.FileName,
            FileSize = x.FileSize,
            UploadedAt = x.UploadedAt,
            ContentType = x.ContentType,
            FileExtension = Path.GetExtension(x.FileName),
            FileSizeFormatted = FormatFileSize(x.FileSize)
        };

        private static string FormatFileSize(long bytes)
        {
            string[] suffixes = { "B", "KB", "MB", "GB", "TB" };
            int counter = 0;
            decimal number = bytes;
            while (number >= 1024 && counter < suffixes.Length - 1)
            {
                number /= 1024;
                counter++;
            }
            return $"{number:n1} {suffixes[counter]}";
        }

        private static string GetTimeAgo(DateTime dateTime)
        {
            var timeSpan = DateTime.UtcNow.Subtract(dateTime);

            if (timeSpan <= TimeSpan.FromSeconds(60))
                return "az önce";

            if (timeSpan <= TimeSpan.FromMinutes(60))
                return $"{timeSpan.Minutes} dakika önce";

            if (timeSpan <= TimeSpan.FromHours(24))
                return $"{timeSpan.Hours} saat önce";

            if (timeSpan <= TimeSpan.FromDays(30))
                return $"{timeSpan.Days} gün önce";

            if (timeSpan <= TimeSpan.FromDays(365))
                return $"{timeSpan.Days / 30} ay önce";

            return $"{timeSpan.Days / 365} yıl önce";
        }
    }
}
