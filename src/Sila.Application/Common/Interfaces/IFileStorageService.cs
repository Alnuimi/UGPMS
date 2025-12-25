namespace Sila.Application.Common.Interfaces;

/// <summary>
/// Interface for file storage operations
/// Supports local file storage with future upgrade path to cloud storage (Azure Blob, AWS S3, etc.)
/// </summary>
public interface IFileStorageService
{
    /// <summary>
    /// Uploads a file to storage and returns the relative path/URL
    /// </summary>
    /// <param name="fileStream">The file stream to upload</param>
    /// <param name="fileName">The name of the file (will be sanitized)</param>
    /// <param name="folderPath">The folder path where the file should be stored (e.g., "projects/{projectId}/deliverables/{deliverableId}")</param>
    /// <param name="cancellationToken">Cancellation token</param>
    /// <returns>The relative path/URL to access the file</returns>
    Task<string> UploadFileAsync(Stream fileStream, string fileName, string folderPath, CancellationToken cancellationToken);

    /// <summary>
    /// Deletes a file from storage
    /// </summary>
    /// <param name="filePath">The relative path/URL of the file to delete</param>
    /// <param name="cancellationToken">Cancellation token</param>
    /// <returns>True if the file was deleted successfully, false otherwise</returns>
    Task<bool> DeleteFileAsync(string filePath, CancellationToken cancellationToken);

    /// <summary>
    /// Gets a file stream for reading
    /// </summary>
    /// <param name="filePath">The relative path/URL of the file</param>
    /// <param name="cancellationToken">Cancellation token</param>
    /// <returns>The file stream, or null if the file doesn't exist</returns>
    Task<Stream?> GetFileStreamAsync(string filePath, CancellationToken cancellationToken);

    /// <summary>
    /// Checks if a file exists
    /// </summary>
    /// <param name="filePath">The relative path/URL of the file</param>
    /// <param name="cancellationToken">Cancellation token</param>
    /// <returns>True if the file exists, false otherwise</returns>
    Task<bool> FileExistsAsync(string filePath, CancellationToken cancellationToken);

    /// <summary>
    /// Gets the full URL/path to access a file
    /// </summary>
    /// <param name="relativePath">The relative path returned from UploadFileAsync</param>
    /// <returns>The full URL/path to access the file</returns>
    string GetFileUrl(string relativePath);
}
