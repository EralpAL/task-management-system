using ForteProject.Dtos;

namespace ForteProject.Services
{
    public interface ICategoryService
    {
        // Basic CRUD Operations
        Task<ApiResponseDto<CategoryDto>> GetCategoryByIdAsync(Guid categoryId, Guid? userId);
        Task<ApiResponseDto<List<CategoryDto>>> GetCategoriesAsync(Guid? userId);
        Task<ApiResponseDto<CategoryDto>> CreateCategoryAsync(CreateCategoryDto createCategoryDto, Guid userId);
        Task<ApiResponseDto<CategoryDto>> UpdateCategoryAsync(Guid categoryId, UpdateCategoryDto updateCategoryDto, Guid userId);
        Task<ApiResponseDto> DeleteCategoryAsync(Guid categoryId, Guid userId);

        // Category with Tasks
        Task<ApiResponseDto<CategoryWithTasksDto>> GetCategoryWithTasksAsync(Guid categoryId, Guid? userId);
        Task<ApiResponseDto<List<CategoryWithTasksDto>>> GetCategoriesWithTasksAsync(Guid? userId);

        // Category Statistics
        Task<ApiResponseDto<object>> GetCategoryStatisticsAsync(Guid categoryId, Guid userId);
        Task<ApiResponseDto<List<object>>> GetAllCategoriesStatisticsAsync(Guid userId);

        // Category Validation
        Task<bool> CategoryExistsAsync(Guid categoryId);
        Task<bool> UserOwnsCategoryAsync(Guid categoryId, Guid userId);
        Task<bool> IsCategoryNameAvailableAsync(string name, Guid? userId, Guid? excludeCategoryId = null);

        // Category Management
        Task<ApiResponseDto> MoveCategoryTasksAsync(Guid fromCategoryId, Guid toCategoryId, Guid userId);
        Task<ApiResponseDto> DeleteCategoryAndTasksAsync(Guid categoryId, Guid userId);
        Task<ApiResponseDto<List<CategoryDto>>> GetCategoriesOrderedByTaskCountAsync(Guid userId);
        Task<ApiResponseDto<List<CategoryDto>>> GetEmptyCategoriesAsync(Guid userId);
    }
} 