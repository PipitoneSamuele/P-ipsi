import { Component } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'app-back-button',
  standalone: true,
  templateUrl: './back-button.component.html',
  styleUrl: './back-button.component.sass'
})
export class BackButtonComponent {

  constructor(private location: Location) {}

  goBack(): void {
    this.location.back();
  }

}