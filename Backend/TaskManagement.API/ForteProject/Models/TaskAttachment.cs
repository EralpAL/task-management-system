using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ForteProject.Models
{
    public class TaskAttachment
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public Guid TaskId { get; set; }                     // Foreign key
        public TaskItem Task { get; set; } = null!;          // Navigation property

        public string FileName { get; set; } = null!;        // Dosya adı (örnek: document.pdf)
        public string FilePath { get; set; } = null!;        // Sunucudaki dosya yolu
        public long FileSize { get; set; }                   // Dosya boyutu byte cinsinden
        public string ContentType { get; set; } = null!;     // MIME tipi (örnek: application/pdf)

        public DateTime UploadedAt { get; set; } // Yükleme zamanı
    }
}
