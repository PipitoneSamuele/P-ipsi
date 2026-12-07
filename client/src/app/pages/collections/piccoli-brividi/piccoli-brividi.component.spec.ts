import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PiccoliBrividiComponent } from './piccoli-brividi.component';

describe('PiccoliBrividiComponent', () => {
  let component: PiccoliBrividiComponent;
  let fixture: ComponentFixture<PiccoliBrividiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PiccoliBrividiComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PiccoliBrividiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
