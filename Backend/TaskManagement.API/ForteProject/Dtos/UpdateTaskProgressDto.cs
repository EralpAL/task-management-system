using System.ComponentModel.DataAnnotations;

namespace ForteProject.Dtos
{
    public class UpdateTaskProgressDto
    {
        [Required(ErrorMessage = "İlerleme yüzdesi zorunludur")]
        [Range(0, 100, ErrorMessage = "İlerleme yüzdesi 0-100 arasında olmalıdır")]
        public int Progress { get; set; }
    }
}