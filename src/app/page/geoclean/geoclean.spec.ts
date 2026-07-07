import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Geoclean } from './geoclean';

describe('Geoclean', () => {
  let component: Geoclean;
  let fixture: ComponentFixture<Geoclean>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Geoclean],
    }).compileComponents();

    fixture = TestBed.createComponent(Geoclean);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
