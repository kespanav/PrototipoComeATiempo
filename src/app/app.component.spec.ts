import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { USE_SUPABASE } from '@core/services/storage/supabase.service';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), { provide: USE_SUPABASE, useValue: false }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
