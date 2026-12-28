using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ForteProject.Dtos;
using ForteProject.Services;

namespace ForteProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CategoriesController : ControllerBase
    {
        private readonly ICategoryService _categoryService;

        public CategoriesController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        /// <summary>
        /// Kategori listesi
        /// </summary>
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<List<CategoryDto>>>> GetCategories()
        {
            var userId = GetCurrentUserId();
            var result = await _categoryService.GetCategoriesAsync(userId);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kategori detayı
        /// </summary>
        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<CategoryDto>>> GetCategory(Guid id)
        {
            var userId = GetCurrentUserId();
            var result = await _categoryService.GetCategoryByIdAsync(id, userId);

            if (!result.Success)
            {
                return NotFound(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kategori ve görevleri ile birlikte
        /// </summary>
        [HttpGet("{id}/with-tasks")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<CategoryWithTasksDto>>> GetCategoryWithTasks(Guid id)
        {
            var userId = GetCurrentUserId();
            var result = await _categoryService.GetCategoryWithTasksAsync(id, userId);

            if (!result.Success)
            {
                return NotFound(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Tüm kategoriler ve görevleri ile birlikte
        /// </summary>
        [HttpGet("with-tasks")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<List<CategoryWithTasksDto>>>> GetCategoriesWithTasks()
        {
            var userId = GetCurrentUserId();
            var result = await _categoryService.GetCategoriesWithTasksAsync(userId);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Yeni kategori oluşturma
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<ApiResponseDto<CategoryDto>>> CreateCategory([FromBody] CreateCategoryDto createCategoryDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<CategoryDto>.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<CategoryDto>.ErrorResult(errors));
            }

            var result = await _categoryService.CreateCategoryAsync(createCategoryDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return CreatedAtAction(nameof(GetCategory), new { id = result.Data!.Id }, result);
        }

        /// <summary>
        /// Kategori güncelleme
        /// </summary>
        [HttpPut("{id}")]
        public async Task<ActionResult<ApiResponseDto<CategoryDto>>> UpdateCategory(Guid id, [FromBody] UpdateCategoryDto updateCategoryDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<CategoryDto>.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<CategoryDto>.ErrorResult(errors));
            }

            var result = await _categoryService.UpdateCategoryAsync(id, updateCategoryDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kategori kısmi güncelleme (PATCH)
        /// </summary>
        [HttpPatch("{id}")]
        public async Task<ActionResult<ApiResponseDto<CategoryDto>>> PatchCategory(Guid id, [FromBody] UpdateCategoryDto updateCategoryDto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto<CategoryDto>.ErrorResult("Geçersiz token"));
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                
                return BadRequest(ApiResponseDto<CategoryDto>.ErrorResult(errors));
            }

            var result = await _categoryService.UpdateCategoryAsync(id, updateCategoryDto, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kategori silme (görevler kategorisiz kalır)
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<ActionResult<ApiResponseDto>> DeleteCategory(Guid id)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized(ApiResponseDto.ErrorResult("Geçersiz token"));
            }

            var result = await _categoryService.DeleteCategoryAsync(id, userId.Value);

            if (!result.Success)
            {
                return BadRequest(result);
            }

            return Ok(result);
        }

        /// <summary>
        /// Kategori adı müsaitlik kontrolü
        /// </summary>
        [HttpGet("check-name/{name}")]
        [AllowAnonymous]
        public async Task<ActionResult<ApiResponseDto<bool>>> CheckCategoryNameAvailability(string name)
        {
            var userId = GetCurrentUserId();
            var isAvailable = await _categoryService.IsCategoryNameAvailableAsync(name, userId);
            return Ok(ApiResponseDto<bool>.SuccessResult(isAvailable, 
                isAvailable ? "Kategori adı müsait" : "Kategori adı zaten kullanılıyor"));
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