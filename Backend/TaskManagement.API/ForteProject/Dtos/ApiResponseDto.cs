namespace ForteProject.Dtos
{
    public class ApiResponseDto<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public T? Data { get; set; }
        public List<string> Errors { get; set; } = new();
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;

        public static ApiResponseDto<T> SuccessResult(T data, string message = "İşlem başarılı")
        {
            return new ApiResponseDto<T>
            {
                Success = true,
                Message = message,
                Data = data
            };
        }

        public static ApiResponseDto<T> ErrorResult(string message, List<string>? errors = null)
        {
            return new ApiResponseDto<T>
            {
                Success = false,
                Message = message,
                Errors = errors ?? new List<string>()
            };
        }

        public static ApiResponseDto<T> ErrorResult(List<string> errors)
        {
            return new ApiResponseDto<T>
            {
                Success = false,
                Message = "Doğrulama hataları",
                Errors = errors
            };
        }
    }

    public class ApiResponseDto : ApiResponseDto<object>
    {
        public static ApiResponseDto SuccessResult(string message = "İşlem başarılı")
        {
            return new ApiResponseDto
            {
                Success = true,
                Message = message
            };
        }

        public static new ApiResponseDto ErrorResult(string message, List<string>? errors = null)
        {
            return new ApiResponseDto
            {
                Success = false,
                Message = message,
                Errors = errors ?? new List<string>()
            };
        }

        public static new ApiResponseDto ErrorResult(List<string> errors)
        {
            return new ApiResponseDto
            {
                Success = false,
                Message = "Doğrulama hataları",
                Errors = errors
            };
        }
    }

    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
        public UserDto User { get; set; } = null!;
    }

    public class PaginatedResponseDto<T>
    {
        public List<T> Items { get; set; } = new();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
        public bool HasNextPage { get; set; }
        public bool HasPreviousPage { get; set; }

        public PaginatedResponseDto(List<T> items, int totalCount, int page, int pageSize)
        {
            Items = items;
            TotalCount = totalCount;
            Page = page;
            PageSize = pageSize;
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize);
            HasNextPage = page < TotalPages;
            HasPreviousPage = page > 1;
        }
    }
} 