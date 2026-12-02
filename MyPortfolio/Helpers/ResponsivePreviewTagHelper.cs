using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.AspNetCore.Razor.TagHelpers;

namespace MyPortfolio.Helpers;

[HtmlTargetElement("img", Attributes = "responsive-preview")]
public sealed class ResponsivePreviewTagHelper(
    IWebHostEnvironment environment, IFileVersionProvider versions) : TagHelper
{
    [ViewContext, HtmlAttributeNotBound]
    public ViewContext ViewContext { get; set; } = null!;

    [HtmlAttributeName("preview-full-width")]
    public int FullWidth { get; set; }

    public override int Order => -1000;

    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        output.Attributes.RemoveAll("responsive-preview");
        var deferred = context.AllAttributes.TryGetAttribute("data-gallery-src", out var source);
        if (!deferred && !context.AllAttributes.TryGetAttribute("src", out source))
            return;

        var path = source.Value?.ToString();
        if (path is null || !path.StartsWith("/images/", StringComparison.Ordinal) ||
            path.Contains('?') || path.Contains('#'))
            return;

        var relative = Path.ChangeExtension(path["/images/".Length..], ".webp");
        var small = $"/images/responsive/360/{relative}";
        var large = $"/images/responsive/720/{relative}";
        if (!environment.WebRootFileProvider.GetFileInfo(small).Exists ||
            !environment.WebRootFileProvider.GetFileInfo(large).Exists)
            return;

        string Versioned(string image) => versions.AddFileVersionToPath(ViewContext.HttpContext.Request.PathBase, image);
        var variants = $"{Versioned(small)} 360w, {Versioned(large)} 720w";
        if (FullWidth > 720)
            variants += $", {Versioned(path)} {FullWidth}w";

        output.Attributes.SetAttribute(deferred ? "data-gallery-srcset" : "srcset", variants);
    }
}
