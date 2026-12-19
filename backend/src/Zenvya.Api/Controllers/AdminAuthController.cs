using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Zenvya.Api.Admin;

namespace Zenvya.Api.Controllers;

[ApiController, Route("api/admin/auth")]
[ServiceFilter(typeof(AdminCsrfFilter))]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class AdminAuthController(UserManager<IdentityUser> users, SignInManager<IdentityUser> signIn,
    IAntiforgery antiforgery, IPasswordHasher<IdentityUser> hasher) : ControllerBase
{
    private static readonly IdentityUser DummyUser = new();
    private static readonly string DummyHash = new PasswordHasher<IdentityUser>().HashPassword(DummyUser, Guid.NewGuid().ToString());

    [AllowAnonymous, HttpGet("csrf")]
    public IActionResult Csrf() => Ok(new { token = antiforgery.GetAndStoreTokens(HttpContext).RequestToken });

    [Authorize(Policy = "CatalogAdministrator"), HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var user = await users.GetUserAsync(User);
        return user is null ? Unauthorized() : Ok(new { email = user.Email });
    }

    [AllowAnonymous, HttpPost("login"), EnableRateLimiting("admin-login")]
    [RequestSizeLimit(16384)]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await users.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            hasher.VerifyHashedPassword(DummyUser, DummyHash, request.Password);
            return FailedLogin();
        }
        var result = await signIn.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
        if (!result.Succeeded || !await users.IsInRoleAsync(user, "Administrator")) return FailedLogin();
        await signIn.SignInAsync(user, isPersistent: false);
        return Ok(new { email = user.Email });
    }

    [Authorize(Policy = "CatalogAdministrator"), HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await signIn.SignOutAsync();
        return NoContent();
    }

    private IActionResult FailedLogin() => Unauthorized(new
    {
        error = "Sign-in failed. Check your email and password. After repeated attempts, wait 15 minutes before trying again."
    });
}

public sealed class LoginRequest
{
    [Required, EmailAddress, StringLength(254)] public string Email { get; set; } = "";
    [Required, StringLength(256)] public string Password { get; set; } = "";
}
