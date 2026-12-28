using System.ComponentModel.DataAnnotations;

namespace ForteProject.Dtos
{
    public class TaskAttachmentDto
    {
        public Guid Id { get; set; }
        public Guid TaskId { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string FilePath { get; set; } = string.Empty;
        public long FileSize { get; set; }
        public string ContentType { get; set; } = string.Empty;
        public DateTime UploadedAt { get; set; }
        
        // Helper properties
        public string FileSizeFormatted { get; set; } = string.Empty;
        public string FileExtension { get; set; } = string.Empty;
    }

    public class CreateTaskAttachmentDto
    {
        [Required(ErrorMessage = "Task ID is required")]
        public Guid TaskId { get; set; }

        [Required(ErrorMessage = "File is required")]
        public IFormFile File { get; set; } = null!;
    }

    public class TaskAttachmentListDto
    {
        public List<TaskAttachmentDto> Attachments { get; set; } = new();
        public int TotalCount { get; set; }
        public long TotalSize { get; set; }
        public string TotalSizeFormatted { get; set; } = string.Empty;
    }
}
