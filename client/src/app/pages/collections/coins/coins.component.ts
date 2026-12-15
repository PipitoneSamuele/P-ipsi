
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

type TypeFilter = 'all' | CoinType;
type StatusFilter = 'all' | CoinStatus;

@Component({
  selector: 'app-coins',
  standalone: true,
  imports: [BackButtonComponent, ModalComponent, FormsModule],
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

  // Gestione modale aggiunta moneta
  isAddCoinModalOpen = false;
  isSavingCoin = false;

  newCoin: NewCoin = this.createEmptyCoin();

  constructor(private coinsService: CoinsService) {}

  ngOnInit(): void {
    this.loadCoins();
  }

  // Crea un oggetto moneta vuoto
  private createEmptyCoin(): NewCoin {
    return {
      country: '',
      year: new Date().getFullYear(),
      value: '',
      type: 'ordinary',
      theme: '',
      color: '',
      symbol: ''
    };
  }

  // Caricamento monete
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

  // Statistiche per tipologia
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

  // Statistiche generali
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

  // Paesi disponibili nel filtro
  get countries(): string[] {
    return [
      'Tutti',
      ...new Set(this.coins.map(coin => coin.country))
    ];
  }

  // Filtraggio monete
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

  // Selezione filtri
  selectType(type: TypeFilter): void {
    this.selectedType = type;
  }

  selectStatus(status: StatusFilter): void {
    this.selectedStatus = status;
  }

  selectCountry(country: string): void {
    this.selectedCountry = country;
  }

  // Apertura modale
  openAddCoinModal(): void {
    this.newCoin = this.createEmptyCoin();
    this.errorMessage = null;
    this.isAddCoinModalOpen = true;
  }

  // Chiusura modale
  closeAddCoinModal(): void {
    if (this.isSavingCoin) return;

    this.isAddCoinModalOpen = false;
    this.newCoin = this.createEmptyCoin();
  }

  // Creazione nuova moneta
  createCoin(): void {
    if (this.isSavingCoin) return;

    this.isSavingCoin = true;
    this.errorMessage = null;

    const coinToCreate: NewCoin = {
      ...this.newCoin,
      country: this.newCoin.country.trim(),
      value: this.newCoin.value.trim(),
      theme: this.newCoin.theme.trim(),
      color: this.newCoin.color.trim(),
      symbol: this.newCoin.symbol.trim()
    };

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

  // Eliminazione moneta
  removeCoin(coin: Coin): void {
    const confirmed = window.confirm(
      `Vuoi davvero eliminare la moneta ${coin.value} - ${coin.country} (${coin.year})?`
    );

    if (!confirmed) return;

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

  // Cambio stato moneta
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
