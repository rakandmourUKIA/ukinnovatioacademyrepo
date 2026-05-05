using Rakan.Domain.Entities;
using Xunit;

namespace Rakan.Tests;

public sealed class CourseTests
{
    [Fact]
    public void Course_DefaultsToNewIdentifier()
    {
        var course = new Course();

        Assert.NotEqual(Guid.Empty, course.Id);
    }
}
