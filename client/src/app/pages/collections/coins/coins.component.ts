
import { Component, OnInit } from '@angular/core';
import { Coin, CoinStatus, CoinType } from '../../../core/models/coin';
import { CoinsService } from '../../../core/services/coin.service';

import { BackButtonComponent } from '../../../shared/back-button/back-button.component';

type TypeFilter = 'all' | CoinType;
type StatusFilter = 'all' | CoinStatus;

@Component({
  selector: 'app-coins',
  standalone: true,
  imports: [BackButtonComponent],
  templateUrl: './coins.component.html',
  styleUrl: './coins.component.sass'
})
export class CoinsComponent implements OnInit {

  selectedType: TypeFilter = 'all';
  selectedStatus: StatusFilter = 'all';
  selectedCountry = 'Tutti';

  coins: Coin[] = [];

  isLoading = true;
  errorMessage: string | null = null;

  constructor(private coinsService: CoinsService) {}

  ngOnInit(): void {
    this.loadCoins();
  }

  loadCoins(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.coinsService.getAllCoins().subscribe({
      next: (coins) => {
        this.coins = coins;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Errore caricamento monete:', error);
        this.errorMessage = 'Impossibile caricare le monete.';
        this.isLoading = false;
      }
    });
  }

  getOrdinaryCoins(): Coin[] {
    return this.coins.filter(coin => coin.type === 'ordinary');
  }

  getCommemorativeCoins(): Coin[] {
    return this.coins.filter(coin => coin.type === 'commemorative');
  }

  getOwnedCoinsByType(type: CoinType): number {
    return this.coins.filter(
      coin => coin.type === type && coin.status === 'possessed'
    ).length;
  }

  getMissingCoinsByType(type: CoinType): number {
    return this.coins.filter(
      coin => coin.type === type && coin.status === 'missing'
    ).length;
  }

  getCompletionByType(type: CoinType): number {
    const total = this.coins.filter(coin => coin.type === type).length;

    if (!total) return 0;

    return Math.round((this.getOwnedCoinsByType(type) / total) * 100);
  }

  get totalCoins(): number {
    return this.coins.length;
  }

  get ownedCoins(): number {
    return this.coins.filter(coin => coin.status === 'possessed').length;
  }

  get missingCoins(): number {
    return this.coins.filter(coin => coin.status === 'missing').length;
  }

  get completionPercentage(): number {
    return this.totalCoins
      ? Math.round((this.ownedCoins / this.totalCoins) * 100)
      : 0;
  }

  get countries(): string[] {
    return [
      'Tutti',
      ...new Set(this.coins.map(coin => coin.country))
    ];
  }

  get filteredCoins(): Coin[] {
    return this.coins.filter(coin => {
      const matchesType =
        this.selectedType === 'all' ||
        coin.type === this.selectedType;

      const matchesStatus =
        this.selectedStatus === 'all' ||
        coin.status === this.selectedStatus;

      const matchesCountry =
        this.selectedCountry === 'Tutti' ||
        coin.country === this.selectedCountry;

      return matchesType && matchesStatus && matchesCountry;
    });
  }

  selectType(type: TypeFilter): void {
    this.selectedType = type;
  }

  selectStatus(status: StatusFilter): void {
    this.selectedStatus = status;
  }

  selectCountry(country: string): void {
    this.selectedCountry = country;
  }

  toggleStatus(coin: Coin): void {
    const newStatus: CoinStatus =
      coin.status === 'possessed' ? 'missing' : 'possessed';

    this.coinsService.updateCoinStatus(coin.id, newStatus).subscribe({
      next: (updatedCoin) => {
        coin.status = updatedCoin.status;
        this.errorMessage = null;
      },
      error: (error) => {
        console.error('Errore aggiornamento stato moneta:', error);
        this.errorMessage = 'Impossibile aggiornare la moneta. Riprova.';
      }
    });
  }
}
