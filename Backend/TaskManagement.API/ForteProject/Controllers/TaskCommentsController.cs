using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ForteProject.Dtos;
using ForteProject.Services;

namespace ForteProject.Controllers
{
    [ApiController]
    [Route("api/tasks/{taskId}/comments")]
    [Authorize]
    public class TaskCommentsController : ControllerBase
    {
        private readonly ITaskService _taskService;

        public TaskCommentsController(ITaskService taskService)
        {
            _taskService = taskService;
        }

        /// <summary>
        /// Görev yorumlarını listeleme
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<ApiResponseDto<List<TaskCommentDto>>>> GetComments(Guid taskId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<List<TaskCommentDto>>.ErrorResult("Geçersiz token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto<List<TaskCommentDto>>.ErrorResult("Görev bulunamadı veya size ait değil"));
            }

            var result = await _taskService.GetTaskCommentsAsync(taskId, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Yeni yorum ekleme
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<ApiResponseDto<TaskCommentDto>>> CreateComment(Guid taskId, [FromBody] CreateTaskCommentDto commentDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskCommentDto>.ErrorResult("Geçersiz token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto<TaskCommentDto>.ErrorResult("Görev bulunamadı veya size ait değil"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<TaskCommentDto>.ErrorResult(errors));
            }

            var result = await _taskService.AddTaskCommentAsync(taskId, commentDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return CreatedAtAction(nameof(GetComment), new { taskId = taskId, commentId = result.Data!.Id }, result);
        }

        /// <summary>
        /// Yorum detayı
        /// </summary>
        [HttpGet("{commentId}")]
        public async Task<ActionResult<ApiResponseDto<TaskCommentDto>>> GetComment(Guid taskId, Guid commentId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskCommentDto>.ErrorResult("Geçersiz token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto<TaskCommentDto>.ErrorResult("Görev bulunamadı veya size ait değil"));
            }

            var result = await _taskService.GetTaskCommentAsync(commentId, userId.Value);

            if (!result.Success)
            {
                return NotFound(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Yorum güncelleme
        /// </summary>
        [HttpPut("{commentId}")]
        public async Task<ActionResult<ApiResponseDto<TaskCommentDto>>> UpdateComment(Guid taskId, Guid commentId, [FromBody] UpdateTaskCommentDto commentDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskCommentDto>.ErrorResult("Geçersiz token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto<TaskCommentDto>.ErrorResult("Görev bulunamadı veya size ait değil"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<TaskCommentDto>.ErrorResult(errors));
            }

            var result = await _taskService.UpdateTaskCommentAsync(commentId, commentDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Yorum silme
        /// </summary>
        [HttpDelete("{commentId}")]
        public async Task<ActionResult<ApiResponseDto>> DeleteComment(Guid taskId, Guid commentId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto.ErrorResult("Geçersiz token"));
            }

            // Validate task exists and belongs to user
            var taskExists = await _taskService.UserOwnsTaskAsync(taskId, userId.Value);
            if (!taskExists)
            {
                return NotFound(ApiResponseDto.ErrorResult("Görev bulunamadı veya size ait değil"));
            }

            var result = await _taskService.DeleteTaskCommentAsync(commentId, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// JWT token'dan kullanıcı ID'si alma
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