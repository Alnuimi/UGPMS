using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sila.Application.Common.Interfaces;

namespace Sila.Infrastructure.FileStorage;

/// <summary>
/// Local file storage service implementation
/// Stores files in wwwroot/uploads/ directory
/// </summary>
public class LocalFileStorageService : IFileStorageService
{
    private readonly string _basePath;
    private readonly ILogger<LocalFileStorageService> _logger;
    private readonly IHostEnvironment _environment;

    public LocalFileStorageService(
        IHostEnvironment environment,
        IOptions<FileStorageOptions> options,
        ILogger<LocalFileStorageService> logger)
    {
        _environment = environment;
        _logger = logger;
        // Use ContentRootPath for file storage (outside wwwroot for security)
        var contentRootPath = _environment.ContentRootPath;
        _basePath = Path.Combine(contentRootPath, options.Value.BasePath ?? "uploads");
        
        // Ensure base directory exists
        if (!Directory.Exists(_basePath))
        {
            Directory.CreateDirectory(_basePath);
            _logger.LogInformation("Created file storage base directory: {BasePath}", _basePath);
        }
    }

    public async Task<string> UploadFileAsync(Stream fileStream, string fileName, string folderPath, CancellationToken cancellationToken)
    {
        if (fileStream == null || fileStream.Length == 0)
            throw new ArgumentException("File stream is empty", nameof(fileStream));

        if (string.IsNullOrWhiteSpace(fileName))
            throw new ArgumentException("File name is required", nameof(fileName));

        // Sanitize file name
        var sanitizedFileName = SanitizeFileName(fileName);
        
        // Sanitize folder path (prevent path traversal)
        var sanitizedFolderPath = SanitizePath(folderPath);

        // Create full directory path
        var fullDirectoryPath = Path.Combine(_basePath, sanitizedFolderPath);
        
        // Ensure directory exists
        if (!Directory.Exists(fullDirectoryPath))
        {
            Directory.CreateDirectory(fullDirectoryPath);
            _logger.LogInformation("Created directory: {Directory}", fullDirectoryPath);
        }

        // Create full file path
        var fullFilePath = Path.Combine(fullDirectoryPath, sanitizedFileName);

        // Check if file already exists and add number suffix if needed
        var finalFilePath = GetUniqueFilePath(fullFilePath);

        try
        {
            // Write file
            using (var fileStreamWriter = new FileStream(finalFilePath, FileMode.Create, FileAccess.Write, FileShare.None))
            {
                await fileStream.CopyToAsync(fileStreamWriter, cancellationToken);
            }

            // Calculate relative path from base path
            var relativePath = Path.GetRelativePath(_basePath, finalFilePath).Replace('\\', '/');
            
            _logger.LogInformation("File uploaded successfully: {RelativePath}", relativePath);
            
            return relativePath;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading file: {FileName} to {Path}", fileName, fullDirectoryPath);
            throw new InvalidOperationException($"Failed to upload file: {ex.Message}", ex);
        }
    }

    public async Task<bool> DeleteFileAsync(string filePath, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(filePath))
            return false;

        try
        {
            // Sanitize path to prevent path traversal
            var sanitizedPath = SanitizePath(filePath);
            var fullPath = Path.Combine(_basePath, sanitizedPath);

            // Ensure file is within base directory (security check)
            if (!fullPath.StartsWith(_basePath, StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning("Attempted to delete file outside base directory: {FilePath}", filePath);
                return false;
            }

            if (File.Exists(fullPath))
            {
                File.Delete(fullPath);
                _logger.LogInformation("File deleted: {FilePath}", filePath);
                return true;
            }

            return false;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting file: {FilePath}", filePath);
            return false;
        }
    }

    public async Task<Stream?> GetFileStreamAsync(string filePath, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(filePath))
            return null;

        try
        {
            var sanitizedPath = SanitizePath(filePath);
            var fullPath = Path.Combine(_basePath, sanitizedPath);

            // Security check: ensure file is within base directory
            if (!fullPath.StartsWith(_basePath, StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning("Attempted to access file outside base directory: {FilePath}", filePath);
                return null;
            }

            if (File.Exists(fullPath))
            {
                return new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read);
            }

            return null;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting file stream: {FilePath}", filePath);
            return null;
        }
    }

    public async Task<bool> FileExistsAsync(string filePath, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(filePath))
            return false;

        try
        {
            var sanitizedPath = SanitizePath(filePath);
            var fullPath = Path.Combine(_basePath, sanitizedPath);

            // Security check
            if (!fullPath.StartsWith(_basePath, StringComparison.OrdinalIgnoreCase))
                return false;

            return File.Exists(fullPath);
        }
        catch
        {
            return false;
        }
    }

    public string GetFileUrl(string relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath))
            return string.Empty;

        // Return URL path (will be served by StaticFiles middleware)
        return $"/uploads/{relativePath.Replace('\\', '/')}";
    }

    /// <summary>
    /// Sanitizes file name to prevent security issues
    /// </summary>
    private string SanitizeFileName(string fileName)
    {
        // Remove path separators and dangerous characters
        var invalidChars = Path.GetInvalidFileNameChars();
        var sanitized = string.Join("_", fileName.Split(invalidChars, StringSplitOptions.RemoveEmptyEntries));
        
        // Remove leading/trailing dots and spaces
        sanitized = sanitized.Trim('.', ' ');
        
        // Limit length
        if (sanitized.Length > 255)
        {
            var extension = Path.GetExtension(sanitized);
            var nameWithoutExt = Path.GetFileNameWithoutExtension(sanitized);
            sanitized = nameWithoutExt.Substring(0, 255 - extension.Length) + extension;
        }

        return sanitized;
    }

    /// <summary>
    /// Sanitizes folder path to prevent path traversal attacks
    /// </summary>
    private string SanitizePath(string path)
    {
        if (string.IsNullOrWhiteSpace(path))
            return string.Empty;

        // Remove path traversal attempts
        path = path.Replace("..", "").Replace("//", "/");
        
        // Remove invalid path characters
        var invalidChars = Path.GetInvalidPathChars();
        path = string.Join("_", path.Split(invalidChars, StringSplitOptions.RemoveEmptyEntries));
        
        // Normalize separators
        path = path.Replace('\\', '/');
        
        // Remove leading/trailing slashes
        path = path.Trim('/');
        
        return path;
    }

    /// <summary>
    /// Gets a unique file path if file already exists (adds number suffix)
    /// </summary>
    private string GetUniqueFilePath(string filePath)
    {
        if (!File.Exists(filePath))
            return filePath;

        var directory = Path.GetDirectoryName(filePath) ?? string.Empty;
        var fileNameWithoutExt = Path.GetFileNameWithoutExtension(filePath);
        var extension = Path.GetExtension(filePath);
        var counter = 1;

        string newFilePath;
        do
        {
            var newFileName = $"{fileNameWithoutExt}_{counter}{extension}";
            newFilePath = Path.Combine(directory, newFileName);
            counter++;
        } while (File.Exists(newFilePath) && counter < 1000); // Prevent infinite loop

        return newFilePath;
    }
}

/// <summary>
/// Configuration options for file storage
/// </summary>
public class FileStorageOptions
{
    public const string SectionName = "FileStorage";
    
    public string BasePath { get; set; } = "uploads";
    public long MaxFileSizeBytes { get; set; } = 524288000; // 500 MB
    public string AllowedExtensions { get; set; } = "*"; // All extensions allowed
}
