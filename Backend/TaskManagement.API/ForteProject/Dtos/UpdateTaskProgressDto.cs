using System.ComponentModel.DataAnnotations;

namespace ForteProject.Dtos
{
    public class UpdateTaskProgressDto
    {
        [Required(ErrorMessage = "Progress is required")]
        [Range(0, 100, ErrorMessage = "Progress must be between 0 and 100")]
        public int Progress { get; set; }
    }
}
