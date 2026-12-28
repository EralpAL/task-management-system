using System.ComponentModel.DataAnnotations;

namespace ForteProject.Dtos
{
    public class CategoryDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string Color { get; set; } = "#007bff";
        public DateTime CreatedAt { get; set; }
        public Guid UserId { get; set; }
        public int TaskCount { get; set; }
    }

    public class CreateCategoryDto
    {
        [Required(ErrorMessage = "Category name is required")]
        [StringLength(100, ErrorMessage = "Category name cannot exceed 100 characters")]
        public string Name { get; set; } = string.Empty;

        [StringLength(500, ErrorMessage = "Description cannot exceed 500 characters")]
        public string? Description { get; set; }

        [RegularExpression(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", ErrorMessage = "Enter a valid hex color (e.g. #FF0000)")]
        public string Color { get; set; } = "#007bff";
    }

    public class UpdateCategoryDto
    {
        [StringLength(100, ErrorMessage = "Category name cannot exceed 100 characters")]
        public string? Name { get; set; }

        [StringLength(500, ErrorMessage = "Description cannot exceed 500 characters")]
        public string? Description { get; set; }

        [RegularExpression(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", ErrorMessage = "Enter a valid hex color (e.g. #FF0000)")]
        public string? Color { get; set; }
    }

    public class CategoryWithTasksDto : CategoryDto
    {
        public List<TaskItemDto> Tasks { get; set; } = new();
    }
}
