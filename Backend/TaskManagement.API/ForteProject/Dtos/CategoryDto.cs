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
        [Required(ErrorMessage = "Kategori adı zorunludur")]
        [StringLength(100, ErrorMessage = "Kategori adı en fazla 100 karakter olabilir")]
        public string Name { get; set; } = string.Empty;

        [StringLength(500, ErrorMessage = "Açıklama en fazla 500 karakter olabilir")]
        public string? Description { get; set; }

        [RegularExpression(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", ErrorMessage = "Geçerli bir hex renk kodu giriniz (örn: #FF0000)")]
        public string Color { get; set; } = "#007bff";
    }

    public class UpdateCategoryDto
    {
        [StringLength(100, ErrorMessage = "Kategori adı en fazla 100 karakter olabilir")]
        public string? Name { get; set; }

        [StringLength(500, ErrorMessage = "Açıklama en fazla 500 karakter olabilir")]
        public string? Description { get; set; }

        [RegularExpression(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", ErrorMessage = "Geçerli bir hex renk kodu giriniz (örn: #FF0000)")]
        public string? Color { get; set; }
    }

    public class CategoryWithTasksDto : CategoryDto
    {
        public List<TaskItemDto> Tasks { get; set; } = new();
    }
} 