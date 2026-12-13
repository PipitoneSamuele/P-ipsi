import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.sass'
})
export class ModalComponent {

  @Input() title: string = '';

  @Output() close = new EventEmitter<void>();

  onClose(): void {
    this.close.emit();
  }

}