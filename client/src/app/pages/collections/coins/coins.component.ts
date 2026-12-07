
import { Component } from '@angular/core';

type CoinType = 'ordinary' | 'commemorative';
type CoinStatus = 'possessed' | 'missing';
type TypeFilter = 'all' | CoinType;
type StatusFilter = 'all' | CoinStatus;

interface Coin {
  id: number;
  country: string;
  year: number;
  value: string;
  type: CoinType;
  status: CoinStatus;
  theme: string;
  color: string;
  symbol: string;
}

@Component({
  selector: 'app-coins',
  standalone: true,
  imports: [],
  templateUrl: './coins.component.html',
  styleUrl: './coins.component.sass'
})
export class CoinsComponent {

  selectedType: TypeFilter = 'all';
  selectedStatus: StatusFilter = 'all';
  selectedCountry = 'Tutti';

  coins: Coin[] = [
    {
      id: 1,
      country: 'Italia',
      year: 2022,
      value: '1 cent',
      type: 'ordinary',
      status: 'possessed',
      theme: 'Monumento a Castel del Monte',
      color: '#b87333',
      symbol: '1'
    },
    {
      id: 2,
      country: 'Italia',
      year: 2021,
      value: '2 cent',
      type: 'ordinary',
      status: 'missing',
      theme: 'Mole Antonelliana',
      color: '#b87333',
      symbol: '2'
    },
    {
      id: 3,
      country: 'Italia',
      year: 2023,
      value: '5 cent',
      type: 'ordinary',
      status: 'possessed',
      theme: 'Colosseo',
      color: '#b87333',
      symbol: '5'
    },
    {
      id: 4,
      country: 'Italia',
      year: 2022,
      value: '10 cent',
      type: 'ordinary',
      status: 'possessed',
      theme: 'Venere di Botticelli',
      color: '#d5a900',
      symbol: '10'
    },
    {
      id: 5,
      country: 'Francia',
      year: 2023,
      value: '20 cent',
      type: 'ordinary',
      status: 'missing',
      theme: 'Seminatrice',
      color: '#d5a900',
      symbol: '20'
    },
    {
      id: 6,
      country: 'Germania',
      year: 2022,
      value: '50 cent',
      type: 'ordinary',
      status: 'possessed',
      theme: 'Porta di Brandeburgo',
      color: '#d5a900',
      symbol: '50'
    },
    {
      id: 7,
      country: 'Italia',
      year: 2023,
      value: '1 euro',
      type: 'ordinary',
      status: 'possessed',
      theme: 'Uomo vitruviano',
      color: '#d5a900',
      symbol: '1€'
    },
    {
      id: 8,
      country: 'Spagna',
      year: 2021,
      value: '2 euro',
      type: 'ordinary',
      status: 'missing',
      theme: 'Re Felipe VI',
      color: '#d5a900',
      symbol: '2€'
    },
    {
      id: 9,
      country: 'Italia',
      year: 2022,
      value: '2 euro',
      type: 'commemorative',
      status: 'possessed',
      theme: 'Giovanni Falcone e Paolo Borsellino',
      color: '#d5a900',
      symbol: '2€'
    },
    {
      id: 10,
      country: 'Italia',
      year: 2023,
      value: '2 euro',
      type: 'commemorative',
      status: 'missing',
      theme: 'Alessandro Manzoni',
      color: '#d5a900',
      symbol: '2€'
    },
    {
      id: 11,
      country: 'Francia',
      year: 2022,
      value: '2 euro',
      type: 'commemorative',
      status: 'possessed',
      theme: 'Jacques Chirac',
      color: '#d5a900',
      symbol: '2€'
    },
    {
      id: 12,
      country: 'Germania',
      year: 2023,
      value: '2 euro',
      type: 'commemorative',
      status: 'missing',
      theme: 'Amburgo - Elbphilharmonie',
      color: '#d5a900',
      symbol: '2€'
    },
    {
      id: 13,
      country: 'Spagna',
      year: 2022,
      value: '2 euro',
      type: 'commemorative',
      status: 'possessed',
      theme: 'Parco nazionale di Garajonay',
      color: '#d5a900',
      symbol: '2€'
    },
    {
      id: 14,
      country: 'Portogallo',
      year: 2023,
      value: '2 euro',
      type: 'commemorative',
      status: 'missing',
      theme: 'Pace',
      color: '#d5a900',
      symbol: '2€'
    }
  ];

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
    coin.status =
      coin.status === 'possessed' ? 'missing' : 'possessed';
  }
}
