using System.ComponentModel.DataAnnotations;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Zenvya.Infrastructure.Data;

namespace Zenvya.Api.Admin;

public static class AdminBootstrap
{
    public static async Task RunAsync(IServiceProvider services, bool reset)
    {
        if (Console.IsInputRedirected) throw new InvalidOperationException("Run admin setup in an interactive terminal. Passwords are entered privately.");
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ZenvyaDbContext>();
        if ((await db.Database.GetPendingMigrationsAsync()).Any())
            throw new InvalidOperationException("Apply the pending EF database migration before creating an administrator.");
        var users = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        Console.Write("Admin email: ");
        var email = (Console.ReadLine() ?? "").Trim();
        if (email.Length > 254 || !new EmailAddressAttribute().IsValid(email)) throw new InvalidOperationException("Enter a valid email address.");
        var user = await users.FindByEmailAsync(email);
        if (reset && (user is null || !await users.IsInRoleAsync(user, "Administrator")))
            throw new InvalidOperationException("That administrator does not exist.");
        if (!reset && user is not null) throw new InvalidOperationException("An account with this email already exists. Use --reset-admin-password to reset an existing administrator.");
        Console.WriteLine("Use 12–256 characters with uppercase, lowercase, a number and a symbol.");
        var password = ReadPassword("Password: ");
        if (password != ReadPassword("Confirm password: ")) throw new InvalidOperationException("The passwords do not match.");
        if (password.Length > 256) throw new InvalidOperationException("The password must not exceed 256 characters.");
        if (reset)
        {
            var token = await users.GeneratePasswordResetTokenAsync(user!);
            Check(await users.ResetPasswordAsync(user!, token, password));
            Check(await users.SetLockoutEndDateAsync(user!, null));
            Check(await users.ResetAccessFailedCountAsync(user!));
            Console.WriteLine("Administrator password reset. Sign in with the new password.");
            return;
        }
        await using var transaction = await db.Database.BeginTransactionAsync();
        if (!await roles.RoleExistsAsync("Administrator")) Check(await roles.CreateAsync(new IdentityRole("Administrator")));
        user = new IdentityUser { UserName = email, Email = email, LockoutEnabled = true };
        Check(await users.CreateAsync(user, password));
        Check(await users.AddToRoleAsync(user, "Administrator"));
        await transaction.CommitAsync();
        Console.WriteLine("Administrator created. Start the API normally, then open /admin on the frontend.");
    }

    private static void Check(IdentityResult result)
    {
        if (!result.Succeeded) throw new InvalidOperationException(string.Join(" ", result.Errors.Select(e => e.Description)));
    }

    private static string ReadPassword(string prompt)
    {
        Console.Write(prompt);
        var value = new StringBuilder();
        while (true)
        {
            var key = Console.ReadKey(intercept: true);
            if (key.Key == ConsoleKey.Enter) { Console.WriteLine(); return value.ToString(); }
            if (key.Key == ConsoleKey.Backspace) { if (value.Length > 0) value.Length--; }
            else if (!char.IsControl(key.KeyChar) && value.Length < 257) value.Append(key.KeyChar);
        }
    }
}
