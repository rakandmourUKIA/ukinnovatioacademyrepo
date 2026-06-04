import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({ name: 'safeHtml', standalone: true })
export class SafeHtmlPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);
  transform(value: string | null | undefined): SafeHtml {
    if (!value) return this.sanitizer.bypassSecurityTrustHtml('');
    // Word / Office (and some rich-text editors) replace every word-
    // separating space with a non-breaking space — both as the literal
    // entity "&nbsp;" and as the U+00A0 character. That tells the browser
    // never to wrap at those positions, so a long pasted sentence ends up
    // breaking mid-word because there's no legal break point. Normalise
    // both forms back to regular spaces so wrapping behaves naturally.
    const cleaned = value
      .replace(/&nbsp;/g, ' ')
      .replace(/ /g, ' ');
    return this.sanitizer.bypassSecurityTrustHtml(cleaned);
  }
}
