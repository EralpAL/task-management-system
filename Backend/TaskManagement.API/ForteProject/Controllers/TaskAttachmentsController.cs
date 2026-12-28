using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ForteProject.Dtos;
using ForteProject.Services;

namespace ForteProject.Controllers
{
    [ApiController]
    [Route("api/tasks/{taskId}/attachments")]
    [Authorize]
    public class TaskAttachmentsController : ControllerBase
    {
        private readonly ITaskService _taskService;
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<TaskAttachmentsController> _logger;

        public TaskAttachmentsController(ITaskService taskService, IWebHostEnvironment environment, ILogger<TaskAttachmentsController> logger)
        {
            _taskService = taskService;
            _environment = environment;
            _logger = logger;
        }

        /// <summary>
        /// Attach a file to a task
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<ApiResponseDto<TaskAttachmentDto>>> UploadAttachment(Guid taskId, [FromForm] CreateTaskAttachmentDto attachmentDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskAttachmentDto>.ErrorResult("Invalid token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto<TaskAttachmentDto>.ErrorResult("Task not found or access denied"));
            }

            attachmentDto.TaskId = taskId;

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<TaskAttachmentDto>.ErrorResult(errors));
            }

            try
            {
                // File validation
                var file = attachmentDto.File;
                if (file == null || file.Length == 0)
                {
                    return BadRequest(ApiResponseDto<TaskAttachmentDto>.ErrorResult("No file selected"));
                }

                // Check file size (10MB max)
                const long maxFileSize = 10 * 1024 * 1024;
                if (file.Length > maxFileSize)
                {
                    return BadRequest(ApiResponseDto<TaskAttachmentDto>.ErrorResult("File size cannot exceed 10 MB"));
                }

                // Check file extension
                var allowedExtensions = new[] { ".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png", ".gif", ".zip", ".rar" };
                var fileExtension = Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!allowedExtensions.Contains(fileExtension))
                {
                    return BadRequest(ApiResponseDto<TaskAttachmentDto>.ErrorResult("Unsupported file type"));
                }

                // Create uploads directory if it doesn't exist
                var uploadsPath = Path.Combine(_environment.WebRootPath ?? _environment.ContentRootPath, "uploads", "attachments");
                Directory.CreateDirectory(uploadsPath);

                // Generate unique filename
                var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                var filePath = Path.Combine(uploadsPath, uniqueFileName);

                // Save file
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                // Create attachment record
                var attachment = new Models.TaskAttachment
                {
                    Id = Guid.NewGuid(),
                    TaskId = taskId,
                    FileName = file.FileName,
                    FilePath = Path.Combine("uploads", "attachments", uniqueFileName),
                    FileSize = file.Length,
                    ContentType = file.ContentType,
                    UploadedAt = DateTime.UtcNow
                };

                var result = await _taskService.AddTaskAttachmentAsync(attachment, userId.Value);

                if (!result.Success)
                {
                    // Clean up file if database operation failed
                    if (System.IO.File.Exists(filePath))
                    {
                        System.IO.File.Delete(filePath);
                    }
                    return BadRequest(result);
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "File upload failed: {Message}", ex.Message);
                return StatusCode(500, ApiResponseDto<TaskAttachmentDto>.ErrorResult("File upload failed"));
            }
        }

        /// <summary>
        /// List task attachments
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<ApiResponseDto<TaskAttachmentListDto>>> GetAttachments(Guid taskId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskAttachmentListDto>.ErrorResult("Invalid token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto<TaskAttachmentListDto>.ErrorResult("Task not found or access denied"));
            }

            var result = await _taskService.GetTaskAttachmentsAsync(taskId, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Download an attachment
        /// </summary>
        [HttpGet("{attachmentId}/download")]
        public async Task<ActionResult> DownloadAttachment(Guid taskId, Guid attachmentId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized();
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound();
            }

            var attachment = await _taskService.GetTaskAttachmentAsync(attachmentId, userId.Value);
            if (attachment == null)
            {
                return NotFound();
            }

            var filePath = Path.Combine(_environment.WebRootPath ?? _environment.ContentRootPath, attachment.FilePath);
            if (!System.IO.File.Exists(filePath))
            {
                return NotFound("File not found");
            }

            var memory = new MemoryStream();
            using (var stream = new FileStream(filePath, FileMode.Open))
            {
                await stream.CopyToAsync(memory);
            }
            memory.Position = 0;

            return File(memory, attachment.ContentType, attachment.FileName);
        }

        /// <summary>
        /// Delete an attachment
        /// </summary>
        [HttpDelete("{attachmentId}")]
        public async Task<ActionResult<ApiResponseDto>> DeleteAttachment(Guid taskId, Guid attachmentId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto.ErrorResult("Invalid token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto.ErrorResult("Task not found or access denied"));
            }

            var result = await _taskService.DeleteTaskAttachmentAsync(attachmentId, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Read the user ID from the JWT
        /// </summary>
        private Guid? GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim != null && Guid.TryParse(userIdClaim.Value, out var userId))
            {
                return userId;
            }
            return null;
        }
    }
}
