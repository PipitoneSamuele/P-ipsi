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
  @Input() saveLabel: string = 'Salva';

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();

  onSave(): void {
    this.save.emit();
  }

  onClose(): void {
    this.close.emit();
  }

}