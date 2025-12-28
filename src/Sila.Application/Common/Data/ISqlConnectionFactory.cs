using System.Data;

namespace Sila.Application.Common.Data;

public interface ISqlConnectionFactory
{
    IDbConnection CreateConnection();
}
