using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rakan.Application.Abstractions;
using Rakan.Application.People;
using Rakan.Domain.Entities;

namespace Rakan.Api.Controllers;

[ApiController]
[Route("api/people")]
public sealed class PeopleController(IApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<PersonDto>>> GetAll(CancellationToken cancellationToken)
    {
        var people = await dbContext.People
            .OrderBy(person => person.SortOrder)
            .ThenBy(person => person.Name)
            .Select(person => ToDto(person))
            .ToListAsync(cancellationToken);

        return Ok(people);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<PersonDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var person = await dbContext.People
            .Where(candidate => candidate.Id == id)
            .Select(candidate => ToDto(candidate))
            .SingleOrDefaultAsync(cancellationToken);

        return person is null ? NotFound() : Ok(person);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<PersonDto>> Create(CreatePersonRequest request, CancellationToken cancellationToken)
    {
        var person = new Person
        {
            Name = request.Name.Trim(),
            Role = request.Role.Trim(),
            Bio = request.Bio.Trim(),
            ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl,
            SortOrder = request.SortOrder
        };

        dbContext.People.Add(person);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = person.Id }, ToDto(person));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<PersonDto>> Update(Guid id, UpdatePersonRequest request, CancellationToken cancellationToken)
    {
        var person = await dbContext.People.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (person is null)
        {
            return NotFound();
        }

        person.Name = request.Name.Trim();
        person.Role = request.Role.Trim();
        person.Bio = request.Bio.Trim();
        person.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl;
        person.SortOrder = request.SortOrder;

        await dbContext.SaveChangesAsync(cancellationToken);
        return Ok(ToDto(person));
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var person = await dbContext.People.SingleOrDefaultAsync(candidate => candidate.Id == id, cancellationToken);
        if (person is null)
        {
            return NotFound();
        }

        dbContext.People.Remove(person);
        await dbContext.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static PersonDto ToDto(Person person) =>
        new(person.Id, person.Name, person.Role, person.Bio, person.ImageUrl, person.SortOrder);
}
