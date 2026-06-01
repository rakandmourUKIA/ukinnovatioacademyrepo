namespace Rakan.Application.Courses;

public sealed record CourseEnquiryDto(
    Guid Id,
    Guid CourseId,
    string CourseTitle,
    string CourseSlug,
    string Name,
    string Email,
    string Phone,
    string Message,
    DateTime CreatedAtUtc);

public sealed record CreateCourseEnquiryRequest(
    string Name,
    string Email,
    string Phone,
    string Message);
