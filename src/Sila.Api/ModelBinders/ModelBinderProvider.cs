using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace Sila.Api.ModelBinders;

public class ModelBinderProvider : IModelBinderProvider
{
    public IModelBinder? GetBinder(ModelBinderProviderContext context)
    {
        if (context.Metadata.ModelType == typeof(Guid) || context.Metadata.ModelType == typeof(Guid?))
        {
            return new GuidModelBinder();
        }

        return null;
    }
}

