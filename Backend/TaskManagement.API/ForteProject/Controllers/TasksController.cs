using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ForteProject.Dtos;
using ForteProject.Services;
using ForteProject.Enums;
using System;

namespace ForteProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly ITaskService _taskService;

        public TasksController(ITaskService taskService)
        {
            _taskService = taskService;
        }

        /// <summary>
        /// Görev listesi - filtreleme ve sayfalama ile
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<ApiResponseDto<TaskListResponseDto>>> GetTasks([FromQuery] TaskFilterDto filterDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskListResponseDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.GetTasksAsync(filterDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev detayı
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> GetTask(Guid id)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.GetTaskByIdAsync(id, userId.Value);

            if (!result.Success)
            {
                return NotFound(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Yeni görev oluşturma
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> CreateTask([FromBody] CreateTaskItemDto createTaskItemDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<TaskItemDto>.ErrorResult(errors));
            }

            var result = await _taskService.CreateTaskAsync(createTaskItemDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return CreatedAtAction(nameof(GetTask), new { id = result.Data!.Id }, result);
        }

        /// <summary>
        /// Görev güncelleme
        /// </summary>
        [HttpPut("{id}")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> UpdateTask(Guid id, [FromBody] UpdateTaskItemDto updateTaskItemDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<TaskItemDto>.ErrorResult(errors));
            }

            var result = await _taskService.UpdateTaskAsync(id, updateTaskItemDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev silme
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<ActionResult<ApiResponseDto>> DeleteTask(Guid id)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.DeleteTaskAsync(id, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev durumu güncelleme
        /// </summary>
        [HttpPatch("{id}/status")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> UpdateTaskStatus(Guid id, [FromBody] UpdateTaskStatusRequest request)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.UpdateTaskStatusAsync(id, request.Status, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev öncelik güncelleme
        /// </summary>
        [HttpPatch("{id}/priority")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> UpdateTaskPriority(Guid id, [FromBody] UpdateTaskPriorityRequest request)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.UpdateTaskPriorityAsync(id, request.Priority, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev ilerleme yüzdesi güncelleme
        /// </summary>
        [HttpPatch("{id}/progress")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> UpdateTaskProgress(Guid id, [FromBody] UpdateTaskProgressDto updateProgressDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<TaskItemDto>.ErrorResult(errors));
            }

            var result = await _taskService.UpdateTaskProgressAsync(id, updateProgressDto.Progress, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev tamamlama
        /// </summary>
        [HttpPost("{id}/complete")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> CompleteTask(Guid id)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.CompleteTaskAsync(id, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev başlatma
        /// </summary>
        [HttpPost("{id}/start")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> StartTask(Guid id)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.StartTaskAsync(id, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev iptal etme
        /// </summary>
        [HttpPost("{id}/cancel")]
        public async Task<ActionResult<ApiResponseDto<TaskItemDto>>> CancelTask(Guid id)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskItemDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.CancelTaskAsync(id, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Görev özeti ve istatistikleri
        /// </summary>
        [HttpGet("summary")]
        public async Task<ActionResult<ApiResponseDto<TaskSummaryDto>>> GetTaskSummary()
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskSummaryDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.GetTaskSummaryAsync(userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Vadesi geçmiş görevler
        /// </summary>
        [HttpGet("overdue")]
        public async Task<ActionResult<ApiResponseDto<TaskListResponseDto>>> GetOverdueTasks([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskListResponseDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.GetOverdueTasksAsync(userId.Value, page, pageSize);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Bugünkü görevler
        /// </summary>
        [HttpGet("today")]
        public async Task<ActionResult<ApiResponseDto<TaskListResponseDto>>> GetTodayTasks()
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<TaskListResponseDto>.ErrorResult("Geçersiz token"));
            }

            var result = await _taskService.GetTodayTasksAsync(userId.Value);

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

    // Request modelleri
    public class UpdateTaskStatusRequest
    {
        public Status Status { get; set; }
    }

    public class UpdateTaskPriorityRequest
    {
        public Priority Priority { get; set; }
    }
} 