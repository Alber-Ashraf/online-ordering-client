import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private translate = inject(TranslateService);
  private platformId = inject(PLATFORM_ID);
  private readonly LANG_KEY = 'app_lang';

  constructor() {
    this.initLanguage();
  }

  private initLanguage(): void {
    let savedLang = 'en';
    if (isPlatformBrowser(this.platformId)) {
      savedLang = localStorage.getItem(this.LANG_KEY) || 'en';
    }
    this.setLanguage(savedLang);
  }

  public setLanguage(lang: string): void {
    this.translate.use(lang);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.LANG_KEY, lang);
      this.setDocumentDirection(lang);
    }
  }

  public toggleLanguage(): void {
    const currentLang = this.translate.currentLang || 'en';
    const newLang = currentLang === 'en' ? 'ar' : 'en';
    this.setLanguage(newLang);
  }

  public getCurrentLang(): string {
    return this.translate.currentLang || 'en';
  }

  private setDocumentDirection(lang: string): void {
    // Document is also a browser-only API!
    if (isPlatformBrowser(this.platformId)) {
      const htmlTag = document.getElementsByTagName('html')[0];
      if (lang === 'ar') {
        htmlTag.setAttribute('dir', 'rtl');
        htmlTag.setAttribute('lang', 'ar');
        document.body.classList.add('rtl'); 
      } else {
        htmlTag.setAttribute('dir', 'ltr');
        htmlTag.setAttribute('lang', 'en');
        document.body.classList.remove('rtl');
      }
    }
  }
}