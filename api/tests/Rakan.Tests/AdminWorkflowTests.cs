using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Api.Controllers;
using Rakan.Application.Abstractions;
using Rakan.Application.Auth;
using Rakan.Application.Categories;
using Rakan.Application.ContentPages;
using Rakan.Application.Courses;
using Rakan.Application.Customers;
using Rakan.Application.Pages;
using Rakan.Application.People;
using Rakan.Application.Ticker;
using Rakan.Domain.Entities;
using Rakan.Infrastructure.Persistence;
using Xunit;

namespace Rakan.Tests;

public sealed class AdminWorkflowTests
{
    private static ApplicationDbContext Database() => new(new DbContextOptionsBuilder<ApplicationDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);

    [Theory]
    [InlineData("admin@example.invalid")]
    [InlineData("ADMIN@EXAMPLE.INVALID")]
    [InlineData(" admin@example.invalid ")]
    public async Task AdminLogin_NormalizesEmail(string email)
    {
        using var db = Database();
        db.Users.Add(new User { Email = "Admin@example.invalid", PasswordHash = "test-hash", Role = "Admin" });
        await db.SaveChangesAsync();
        var controller = new AuthController(db, new TestHasher(), new TestTokens());
        var result = await controller.Login(new LoginRequest(email, "test-password"), default);
        Assert.IsType<OkObjectResult>(result.Result);
    }

    [Fact]
    public async Task CategoryCreate_RejectsDuplicateSlugAndName()
    {
        using var db = Database();
        db.Categories.Add(new Category { Name = "AI", Slug = "ai" });
        await db.SaveChangesAsync();
        var controller = new CategoriesController(db);
        Assert.IsType<BadRequestObjectResult>((await controller.Create(new("Another", "AI", "", 0), default)).Result);
        Assert.IsType<BadRequestObjectResult>((await controller.Create(new("ai", "another", "", 0), default)).Result);
        Assert.Equal(1, await db.Categories.CountAsync());
    }

    [Theory]
    [InlineData(" ", "valid", "", 0)]
    [InlineData("Valid", "bad slug", "", 0)]
    [InlineData("Valid", "valid", "", -1)]
    public async Task CategoryCreate_RejectsInvalidValues(string name, string slug, string description, int order)
    {
        using var db = Database();
        var result = await new CategoriesController(db).Create(new(name, slug, description, order), default);
        Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Empty(db.Categories);
    }

    [Fact]
    public async Task CategoryRename_PreservesCourseAssignments()
    {
        using var db = Database();
        var category = new Category { Name = "Old category", Slug = "old" };
        var assigned = new Course { Title = "Assigned", Slug = "assigned", Category = category.Name };
        var other = new Course { Title = "Other", Slug = "other", Category = "Unrelated" };
        db.AddRange(category, assigned, other);
        await db.SaveChangesAsync();
        var result = await new CategoriesController(db).Update(category.Id, new("New category", "new", "", 0), default);
        Assert.IsType<OkObjectResult>(result.Result);
        Assert.Equal("New category", assigned.Category);
        Assert.Equal("Unrelated", other.Category);
    }

    [Fact]
    public async Task CategoryDelete_ProtectsCategoriesWithCourses()
    {
        using var db = Database();
        var category = new Category { Name = "In use", Slug = "in-use" };
        db.AddRange(category, new Course { Title = "Course", Slug = "course", Category = category.Name });
        await db.SaveChangesAsync();
        Assert.IsType<ConflictObjectResult>(await new CategoriesController(db).Delete(category.Id, default));
        Assert.Equal(1, await db.Categories.CountAsync());
    }

    [Fact]
    public async Task Enrollment_RejectsOversizedMessageBeforeSaving()
    {
        using var db = Database();
        var controller = new EnrollmentsController(db)
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity([new Claim("sub", Guid.NewGuid().ToString())], "Test")) } }
        };
        var result = await controller.RequestEnrollment(new("course", new string('x', 2001)), default);
        Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Empty(db.Enrollments);
    }

    [Theory]
    [InlineData(121, 0)]
    [InlineData(0, 2001)]
    public async Task EnrollmentDecision_RejectsOversizedFields(int couponLength, int noteLength)
    {
        using var db = Database();
        var result = await new EnrollmentsController(db).AdminDecide(Guid.NewGuid(), new("approved", new string('x', couponLength), new string('x', noteLength)), default);
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task PersonAndTicker_ValidateDatabaseLimits()
    {
        using var db = Database();
        var person = await new PeopleController(db).Create(new CreatePersonRequest("Name", "Role", new string('x', 2001), null, 0), default);
        var ticker = await new TickerController(db).Create(new CreateTickerItemRequest(new string('x', 201), 0), default);
        Assert.IsType<BadRequestObjectResult>(person.Result);
        Assert.IsType<BadRequestObjectResult>(ticker.Result);
        Assert.Empty(db.People);
        Assert.Empty(db.TickerItems);
    }

    [Theory]
    [InlineData("{")]
    [InlineData("{}")]
    [InlineData("[{}]")]
    [InlineData("[{\"id\":\"same\",\"type\":\"hero\",\"content\":{}},{\"id\":\"same\",\"type\":\"hero\",\"content\":{}}]")]
    public async Task Cms_RejectsInvalidBlockContent(string blocks)
    {
        using var db = Database();
        var result = await new ContentPagesController(db).Create(new("test", "Test", "draft", null, null, null, blocks), default);
        Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Empty(db.ContentPages);
    }

    [Fact]
    public async Task Cms_RejectsOverlongMetadata()
    {
        using var db = Database();
        var result = await new ContentPagesController(db).Create(new("test", "Test", "draft", null, new string('x', 221), null, "[]"), default);
        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task Cms_ProtectsBuiltInAddressesAndPages()
    {
        using var db = Database();
        var page = new ContentPage { Slug = "about", Title = "About", Status = "published", BlocksJson = "[]" };
        db.ContentPages.Add(page);
        await db.SaveChangesAsync();
        var controller = new ContentPagesController(db);
        Assert.IsType<BadRequestObjectResult>((await controller.Update(page.Id, new("renamed", "About", "published", null, null, null, "[]"), default)).Result);
        Assert.IsType<ConflictObjectResult>(await controller.Delete(page.Id, default));
        Assert.Equal("about", page.Slug);
        Assert.Equal(1, await db.ContentPages.CountAsync());
    }

    [Theory]
    [InlineData("invalid")]
    [InlineData("[]")]
    [InlineData("{\"_sections\":\"not json\"}")]
    public async Task LegacyPages_RejectMalformedContent(string json)
    {
        using var db = Database();
        var result = await new PagesController(db).Upsert("test", new UpsertPageContentRequest(json), default);
        Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Empty(db.PageContents);
    }

    [Fact]
    public async Task Course_RejectsPriceOutsideDatabasePrecision()
    {
        using var db = Database();
        var result = await new CoursesController(db).Create(new CreateCourseRequest("Test", "test", "", "Description", "Category", 100000000m, 8, false), default);
        Assert.IsType<BadRequestObjectResult>(result.Result);
        Assert.Empty(db.Courses);
    }

    private sealed class TestHasher : IPasswordHasher
    {
        public string Hash(string password) => "test-hash";
        public bool Verify(string password, string hash) => password == "test-password" && hash == "test-hash";
    }

    private sealed class TestTokens : IJwtTokenService
    {
        public string CreateToken(User user) => "test-token";
        public string CreateCustomerToken(Customer customer) => "test-customer-token";
        public string CreatePasswordResetToken(Customer customer) => "test-reset-token";
    }
}
