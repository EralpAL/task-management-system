using ForteProject.Mapping;
using ForteProject.Data;
using ForteProject.Dtos;
using ForteProject.Models;
using Microsoft.EntityFrameworkCore;

namespace ForteProject.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ApplicationDbContext _context;

        public CategoryService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponseDto<CategoryDto>> GetCategoryByIdAsync(Guid categoryId, Guid? userId)
        {
            try
            {
                var query = _context.Categories
                    .Include(c => c.Tasks)
                    .AsQueryable();

                if (userId.HasValue)
                {
                    query = query.Where(c => c.UserId == userId.Value);
                }

                var category = await query.FirstOrDefaultAsync(c => c.Id == categoryId);

                if (category == null)
                {
                    return ApiResponseDto<CategoryDto>.ErrorResult("Kategori bulunamadı");
                }

                var categoryDto = MappingProfile.ToCategoryDto(category);
                return ApiResponseDto<CategoryDto>.SuccessResult(categoryDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<CategoryDto>.ErrorResult("Kategori alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<List<CategoryDto>>> GetCategoriesAsync(Guid? userId)
        {
            try
            {
                var query = _context.Categories
                    .Include(c => c.Tasks)
                    .AsQueryable();

                if (userId.HasValue)
                {
                    query = query.Where(c => c.UserId == userId.Value);
                }

                var categories = await query
                    .OrderBy(c => c.Name)
                    .ToListAsync();

                var categoryDtos = categories.Select(MappingProfile.ToCategoryDto).ToList();
                return ApiResponseDto<List<CategoryDto>>.SuccessResult(categoryDtos);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<List<CategoryDto>>.ErrorResult("Kategoriler alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<CategoryDto>> CreateCategoryAsync(CreateCategoryDto createCategoryDto, Guid userId)
        {
            try
            {
                // Kategori adı kontrolü
                if (!await IsCategoryNameAvailableAsync(createCategoryDto.Name, userId))
                {
                    return ApiResponseDto<CategoryDto>.ErrorResult("Bu kategori adı zaten kullanılıyor");
                }

                var category = MappingProfile.ToCategory(createCategoryDto);
                category.Id = Guid.NewGuid();
                category.UserId = userId;
                category.CreatedAt = DateTime.UtcNow;

                _context.Categories.Add(category);
                await _context.SaveChangesAsync();

                var categoryDto = MappingProfile.ToCategoryDto(category);
                return ApiResponseDto<CategoryDto>.SuccessResult(categoryDto, "Kategori başarıyla oluşturuldu");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<CategoryDto>.ErrorResult("Kategori oluşturulurken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<CategoryDto>> UpdateCategoryAsync(Guid categoryId, UpdateCategoryDto updateCategoryDto, Guid userId)
        {
            try
            {
                var category = await _context.Categories
                    .FirstOrDefaultAsync(c => c.Id == categoryId && c.UserId == userId);

                if (category == null)
                {
                    return ApiResponseDto<CategoryDto>.ErrorResult("Kategori bulunamadı");
                }

                // Kategori adı kontrolü
                if (!string.IsNullOrEmpty(updateCategoryDto.Name) && 
                    !await IsCategoryNameAvailableAsync(updateCategoryDto.Name, userId, categoryId))
                {
                    return ApiResponseDto<CategoryDto>.ErrorResult("Bu kategori adı zaten kullanılıyor");
                }

                MappingProfile.Apply(updateCategoryDto, category);

                await _context.SaveChangesAsync();

                // Güncellenmiş kategoriyi task count ile birlikte getir
                var updatedCategory = await _context.Categories
                    .Include(c => c.Tasks)
                    .FirstAsync(c => c.Id == categoryId);

                var categoryDto = MappingProfile.ToCategoryDto(updatedCategory);
                return ApiResponseDto<CategoryDto>.SuccessResult(categoryDto, "Kategori başarıyla güncellendi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<CategoryDto>.ErrorResult("Kategori güncellenirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto> DeleteCategoryAsync(Guid categoryId, Guid userId)
        {
            try
            {
                var category = await _context.Categories
                    .Include(c => c.Tasks)
                    .FirstOrDefaultAsync(c => c.Id == categoryId && c.UserId == userId);

                if (category == null)
                {
                    return ApiResponseDto.ErrorResult("Kategori bulunamadı");
                }

                // Kategoriye ait görevlerin CategoryId'sini null yap (SetNull)
                foreach (var task in category.Tasks)
                {
                    task.CategoryId = null;
                }

                _context.Categories.Remove(category);
                await _context.SaveChangesAsync();

                return ApiResponseDto.SuccessResult("Kategori başarıyla silindi");
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto.ErrorResult("Kategori silinirken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<CategoryWithTasksDto>> GetCategoryWithTasksAsync(Guid categoryId, Guid? userId)
        {
            try
            {
                var query = _context.Categories
                    .Include(c => c.Tasks)
                        .ThenInclude(t => t.User)
                    .Include(c => c.Tasks)
                        .ThenInclude(t => t.Attachments)
                    .Include(c => c.Tasks)
                        .ThenInclude(t => t.Comments)
                    .AsQueryable();

                if (userId.HasValue)
                {
                    query = query.Where(c => c.UserId == userId.Value);
                }

                var category = await query.FirstOrDefaultAsync(c => c.Id == categoryId);

                if (category == null)
                {
                    return ApiResponseDto<CategoryWithTasksDto>.ErrorResult("Kategori bulunamadı");
                }

                var categoryDto = MappingProfile.ToCategoryWithTasksDto(category);
                return ApiResponseDto<CategoryWithTasksDto>.SuccessResult(categoryDto);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<CategoryWithTasksDto>.ErrorResult("Kategori görevleri alınırken hata oluştu");
            }
        }

        public async Task<ApiResponseDto<List<CategoryWithTasksDto>>> GetCategoriesWithTasksAsync(Guid? userId)
        {
            try
            {
                var query = _context.Categories
                    .Include(c => c.Tasks)
                        .ThenInclude(t => t.User)
                    .Include(c => c.Tasks)
                        .ThenInclude(t => t.Attachments)
                    .Include(c => c.Tasks)
                        .ThenInclude(t => t.Comments)
                    .AsQueryable();

                if (userId.HasValue)
                {
                    query = query.Where(c => c.UserId == userId.Value);
                }

                var categories = await query
                    .OrderBy(c => c.Name)
                    .ToListAsync();

                var categoryDtos = categories.Select(MappingProfile.ToCategoryWithTasksDto).ToList();
                return ApiResponseDto<List<CategoryWithTasksDto>>.SuccessResult(categoryDtos);
            }
            catch (Exception ex)
            {
                Serilog.Log.Error(ex, "Service operation failed");
                return ApiResponseDto<List<CategoryWithTasksDto>>.ErrorResult("Kategoriler görevleri alınırken hata oluştu");
            }
        }

        public async Task<bool> CategoryExistsAsync(Guid categoryId)
        {
            return await _context.Categories.AnyAsync(c => c.Id == categoryId);
        }

        public async Task<bool> UserOwnsCategoryAsync(Guid categoryId, Guid userId)
        {
            return await _context.Categories.AnyAsync(c => c.Id == categoryId && c.UserId == userId);
        }

        public async Task<bool> IsCategoryNameAvailableAsync(string name, Guid? userId, Guid? excludeCategoryId = null)
        {
            var query = _context.Categories.Where(c => c.Name == name);
            if (userId.HasValue)
            {
                query = query.Where(c => c.UserId == userId.Value);
            }
            
            if (excludeCategoryId.HasValue)
            {
                query = query.Where(c => c.Id != excludeCategoryId.Value);
            }

            return !await query.AnyAsync();
        }

        // Diğer metodlar için placeholder implementasyonlar
        public Task<ApiResponseDto<object>> GetCategoryStatisticsAsync(Guid categoryId, Guid userId)
        {
            throw new NotImplementedException("Bu metod henüz implemente edilmedi");
        }

        public Task<ApiResponseDto<List<object>>> GetAllCategoriesStatisticsAsync(Guid userId)
        {
            throw new NotImplementedException("Bu metod henüz implemente edilmedi");
        }

        public Task<ApiResponseDto> MoveCategoryTasksAsync(Guid fromCategoryId, Guid toCategoryId, Guid userId)
        {
            throw new NotImplementedException("Bu metod henüz implemente edilmedi");
        }

        public Task<ApiResponseDto> DeleteCategoryAndTasksAsync(Guid categoryId, Guid userId)
        {
            throw new NotImplementedException("Bu metod henüz implemente edilmedi");
        }

        public Task<ApiResponseDto<List<CategoryDto>>> GetCategoriesOrderedByTaskCountAsync(Guid userId)
        {
            throw new NotImplementedException("Bu metod henüz implemente edilmedi");
        }

        public Task<ApiResponseDto<List<CategoryDto>>> GetEmptyCategoriesAsync(Guid userId)
        {
            throw new NotImplementedException("Bu metod henüz implemente edilmedi");
        }
    }
}
