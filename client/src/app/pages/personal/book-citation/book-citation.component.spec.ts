import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookCitationComponent } from './book-citation.component';

describe('BookCitationComponent', () => {
  let component: BookCitationComponent;
  let fixture: ComponentFixture<BookCitationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookCitationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BookCitationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
