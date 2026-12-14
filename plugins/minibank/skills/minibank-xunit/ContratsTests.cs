using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using MiniBank.Transfers.Application;
using MiniBank.Transfers.Clients;
using MiniBank.Transfers.Data;
using MiniBank.Transfers.Diagnostics;
using MiniBank.Transfers.Domain;
using Xunit;

namespace MiniBank.Lab.Tests;

public class ContratsTests
{
    [Fact]
    public void MB001_MB002_DemiCentime()
        => Assert.Equal(2.13m, TransferFeeCalculator.Compute(425m, true));

    [Fact]
    public void MinimumInterdevises()
        => Assert.Equal(2m, TransferFeeCalculator.Compute(100m, true));

    [Fact]
    public void MemeDevise()
        => Assert.Equal(0.50m, TransferFeeCalculator.Compute(425m, false));

    [Fact]
    public async Task MB003_CompteAbsentAuDebit()
    {
        using var lab = new BancVirement();
        lab.Debit = AccountOperationStatus.NotFound;
        var result = await lab.Emettre(100m);
        Assert.Equal(TransferError.SourceAccountNotFound, result.Error);
        Assert.Null(result.Transfer);
        Assert.Equal(1, lab.Debits);
        Assert.Equal(0, lab.Credits);
        Assert.Empty(lab.Service.GetHistory("A", 1, 10).Items);
    }

    [Fact]
    public async Task VirementNominal()
    {
        using var lab = new BancVirement();
        var result = await lab.Emettre(100m);
        Assert.Null(result.Error);
        Assert.NotNull(result.Transfer);
        Assert.Equal(100.50m, lab.MontantDebite);
        Assert.Equal(100m, lab.MontantCredite);
        Assert.Single(lab.Service.GetHistory("A", 1, 10).Items);
    }
}

// Chaque test possède son horloge et son magasin, sans appel HTTP ni lancement d'Aspire.
public sealed class BancVirement : IAccountsClient, IFxRatesClient, IDisposable
{
    private readonly ServiceProvider services = new ServiceCollection().AddMetrics().BuildServiceProvider();
    public TransferService Service { get; }
    public AccountOperationStatus Debit { get; set; } = AccountOperationStatus.Done;
    public int Debits { get; private set; }
    public int Credits { get; private set; }
    public decimal MontantDebite { get; private set; }
    public decimal MontantCredite { get; private set; }
    public string DeviseCible { get; set; } = "EUR";
    public FxLookupStatus StatutChange { get; set; } = FxLookupStatus.Found;
    public decimal Taux { get; set; } = 1.25m;
    public DateTimeOffset Maintenant { get; set; } = new(2026, 1, 1, 12, 0, 0, TimeSpan.Zero);
    private sealed class Horloge(BancVirement banc) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => banc.Maintenant;
    }

    public BancVirement()
    {
        var clock = new Horloge(this);
        var config = new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["Seed:TransferCount"] = "0" }).Build();
        Service = new TransferService(new InMemoryTransferStore(config, clock), this, this, clock,
            new TransfersMetrics(services.GetRequiredService<System.Diagnostics.Metrics.IMeterFactory>()),
            NullLogger<TransferService>.Instance);
    }

    public Task<TransferResult> Emettre(decimal montant, string cible = "B")
        => Service.CreateAsync(new("A", cible, montant, "TP"), CancellationToken.None);
    public Task<AccountInfo?> GetAsync(string id, CancellationToken ct)
        => Task.FromResult<AccountInfo?>(id is "A" or "B"
            ? new AccountInfo(id, "C", id == "A" ? "EUR" : DeviseCible, 50_000m) : null);
    public Task<AccountOperationStatus> DebitAsync(string id, decimal amount, string label, string reference, CancellationToken ct)
    {
        Debits++;
        MontantDebite = amount;
        return Task.FromResult(Debit);
    }
    public Task<AccountOperationStatus> CreditAsync(string id, decimal amount, string label, string reference, CancellationToken ct)
    {
        Credits++;
        MontantCredite = amount;
        return Task.FromResult(AccountOperationStatus.Done);
    }
    public Task<FxLookup> GetRateAsync(string from, string to, CancellationToken ct)
        => Task.FromResult(new FxLookup(StatutChange, StatutChange == FxLookupStatus.Found
            ? new FxRateQuote(from, to, Taux, Maintenant, "TP") : null));
    public void Dispose() => services.Dispose();
}
