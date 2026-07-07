import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EWaste } from './e-waste';

describe('EWaste', () => {
  let component: EWaste;
  let fixture: ComponentFixture<EWaste>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EWaste],
    }).compileComponents();

    fixture = TestBed.createComponent(EWaste);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
