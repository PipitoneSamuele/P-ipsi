import { Component, EventEmitter, Input, Output } from '@angular/core';

export type CollectionItemStatus = 'possessed' | 'missing';

@Component({
  selector: 'app-collection-item',
  standalone: true,
  imports: [],
  templateUrl: './collection-item.component.html',
  styleUrl: './collection-item.component.sass'
})
export class CollectionItemComponent {

  @Input({ required: true }) status!: CollectionItemStatus;
  @Input() imageRatio = '3 / 4';

  @Output() toggleStatus = new EventEmitter<void>();
  @Output() remove = new EventEmitter<void>();

  onToggleStatus(): void {
    this.toggleStatus.emit();
  }

  onRemove(): void {
    this.remove.emit();
  }
}