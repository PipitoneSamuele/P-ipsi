
import { Component, OnInit } from '@angular/core';

import {
  Coin,
  CoinStatus,
  CoinType,
  NewCoin
} from '../../../core/models/coin';

import { CoinsService } from '../../../core/services/coin.service';
import { BackButtonComponent } from '../../../shared/back-button/back-button.component';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { FormsModule } from '@angular/forms';
import { CollectionItemComponent } from '../../../shared/collection-item/collection-item.component';

type TypeFilter = 'all' | CoinType;
type StatusFilter = 'all' | CoinStatus;

@Component({
  selector: 'app-coins',
  standalone: true,
  imports: [BackButtonComponent, ModalComponent, FormsModule, CollectionItemComponent],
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

  isAddCoinModalOpen = false;
  isSavingCoin = false;

  newCoin: NewCoin = this.createEmptyCoin();

  constructor(private coinsService: CoinsService) {}

  ngOnInit(): void {
    this.loadCoins();
  }

  private createEmptyCoin(): NewCoin {
    return {
      country: '',
      year: new Date().getFullYear(),
      value: '',
      type: 'ordinary',
      theme: '',
      color: '',
      symbol: '',
      imageUrl: ''
    };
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

  openAddCoinModal(): void {
    this.newCoin = this.createEmptyCoin();
    this.errorMessage = null;
    this.isAddCoinModalOpen = true;
  }

  closeAddCoinModal(): void {
    if (this.isSavingCoin) return;

    this.isAddCoinModalOpen = false;
    this.newCoin = this.createEmptyCoin();
  }

  createCoin(): void {
    if (this.isSavingCoin) return;

    const imageUrl = this.newCoin.imageUrl.trim();

    if (imageUrl) {
      try {
        const parsedUrl = new URL(imageUrl);

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          throw new Error('URL non valido');
        }
      } catch {
        this.errorMessage = 'Inserisci un URL immagine valido (http o https).';
        return;
      }
    }

    const coinToCreate: NewCoin = {
      ...this.newCoin,
      country: this.newCoin.country.trim(),
      value: this.newCoin.value.trim(),
      theme: this.newCoin.theme.trim(),
      color: this.newCoin.color.trim(),
      symbol: this.newCoin.symbol.trim(),
      imageUrl
    };

    this.isSavingCoin = true;
    this.errorMessage = null;

    this.coinsService.addCoin(coinToCreate).subscribe({
      next: (createdCoin) => {
        this.coins = [...this.coins, createdCoin];

        this.isSavingCoin = false;
        this.isAddCoinModalOpen = false;
        this.newCoin = this.createEmptyCoin();
      },
      error: (error) => {
        console.error('Errore creazione moneta:', error);

        this.errorMessage = 'Impossibile aggiungere la moneta. Riprova.';
        this.isSavingCoin = false;
      }
    });
  }

  removeCoin(coin: Coin): void {
    this.errorMessage = null;

    this.coinsService.deleteCoin(coin.id).subscribe({
      next: () => {
        this.coins = this.coins.filter(
          existingCoin => existingCoin.id !== coin.id
        );
      },
      error: (error) => {
        console.error('Errore eliminazione moneta:', error);
        this.errorMessage = 'Impossibile eliminare la moneta. Riprova.';
      }
    });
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
