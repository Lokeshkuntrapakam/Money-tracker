import { Injectable, computed, signal } from '@angular/core';

interface LocalProfile {
  fullName: string;
}

@Injectable({ providedIn: 'root' })
export class LocalSession {
  private readonly profileKey = 'mt-local-profile';
  private readonly sessionKey = 'mt-local-session';
  readonly active = signal(false);
  readonly profileName = signal('');
  readonly hasProfile = computed(() => this.profileName().length > 0);
  readonly error = signal<string | null>(null);

  constructor() {
    try {
      const savedProfile = localStorage.getItem(this.profileKey);
      if (savedProfile) {
        const profile: unknown = JSON.parse(savedProfile);
        if (profile && typeof profile === 'object' && 'fullName' in profile && typeof profile.fullName === 'string') {
          this.profileName.set(profile.fullName);
          this.active.set(localStorage.getItem(this.sessionKey) === 'active');
        } else {
          throw new Error('The saved local profile is not in the expected format.');
        }
      }
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not restore the local profile.');
    }
  }

  createProfile(fullName: string): boolean {
    const name = fullName.trim();
    if (name.length < 2 || name.length > 100) {
      this.error.set('Enter a name between 2 and 100 characters.');
      return false;
    }
    try {
      localStorage.setItem(this.profileKey, JSON.stringify({ fullName: name } satisfies LocalProfile));
      localStorage.setItem(this.sessionKey, 'active');
      this.profileName.set(name);
      this.active.set(true);
      this.error.set(null);
      return true;
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not save your local profile.');
      return false;
    }
  }

  continue(): boolean {
    if (!this.hasProfile()) {
      this.error.set('Create a local profile before continuing.');
      return false;
    }
    try {
      localStorage.setItem(this.sessionKey, 'active');
      this.active.set(true);
      this.error.set(null);
      return true;
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not open your local profile.');
      return false;
    }
  }

  exit(): void {
    try {
      localStorage.removeItem(this.sessionKey);
      this.active.set(false);
      this.error.set(null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not sign out of the local profile.');
    }
  }
}
