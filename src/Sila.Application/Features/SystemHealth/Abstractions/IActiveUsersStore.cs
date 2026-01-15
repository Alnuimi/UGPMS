namespace Sila.Application.Features.SystemHealth.Abstractions;

public interface IActiveUsersStore
{
    void Touch(string userId);
    int Count();
    void Clear();
}