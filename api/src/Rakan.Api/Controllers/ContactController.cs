using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.Contact;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/contact")]
public sealed class ContactController(IApplicationDbContext dbContext) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Submit(ContactRequest request, CancellationToken cancellationToken)
    {
        var submission = new ContactSubmission
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim(),
            Company = request.Company?.Trim(),
            Message = request.Message.Trim()
        };

        dbContext.ContactSubmissions.Add(submission);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Accepted(new { submission.Id });
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("submissions")]
    public async Task<ActionResult<IReadOnlyList<ContactSubmission>>> GetSubmissions(CancellationToken cancellationToken)
    {
        var submissions = await dbContext.ContactSubmissions
            .OrderByDescending(submission => submission.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return Ok(submissions);
    }
}
