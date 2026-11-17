import {Injectable, inject, signal} from '@angular/core';
import {Router} from '@angular/router';
import {TransitionType} from '../models/task.model';

@Injectable({providedIn: 'root'})
export class NavigationState {
  private readonly router = inject(Router);
  private readonly pendingTransition = signal<TransitionType>('none');

  navigate(path: '/dashboard' | '/calendar' | '/settings', transition: TransitionType = 'none'): void {
    this.pendingTransition.set(transition);
    void this.router.navigate([path]);
  }

  setTransition(transition: TransitionType): void {
    this.pendingTransition.set(transition);
  }

  consumeTransition(): TransitionType {
    const current = this.pendingTransition();
    this.pendingTransition.set('none');
    return current;
  }
}
