import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Plastic } from './plastic';

describe('Plastic', () => {
  let component: Plastic;
  let fixture: ComponentFixture<Plastic>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Plastic],
    }).compileComponents();

    fixture = TestBed.createComponent(Plastic);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
