import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnyBlock } from './block-types';
import { HeroBlockComponent } from './hero-block.component';
import { RichTextBlockComponent } from './rich-text-block.component';
import { TwoColumnBlockComponent } from './two-column-block.component';
import { StatsBlockComponent } from './stats-block.component';
import { CardsBlockComponent } from './cards-block.component';
import { PillarsBlockComponent } from './pillars-block.component';
import { FaqBlockComponent } from './faq-block.component';
import { CtaStripBlockComponent } from './cta-strip-block.component';
import { FeaturedCoursesBlockComponent } from './featured-courses-block.component';
import { OurPeopleBlockComponent } from './our-people-block.component';
import { ContactFormBlockComponent } from './contact-form-block.component';

/**
 * Dispatch component — given a single block, renders the right component.
 * Used by ContentPageComponent (public) and the admin preview pane.
 */
@Component({
  selector: 'app-block-renderer',
  standalone: true,
  imports: [
    CommonModule,
    HeroBlockComponent,
    RichTextBlockComponent,
    TwoColumnBlockComponent,
    StatsBlockComponent,
    CardsBlockComponent,
    PillarsBlockComponent,
    FaqBlockComponent,
    CtaStripBlockComponent,
    FeaturedCoursesBlockComponent,
    OurPeopleBlockComponent,
    ContactFormBlockComponent,
  ],
  template: `
    @switch (block?.type) {
      @case ('hero')             { <app-hero-block              [data]="$any(block?.content)" /> }
      @case ('richText')         { <app-rich-text-block         [data]="$any(block?.content)" /> }
      @case ('twoColumn')        { <app-two-column-block        [data]="$any(block?.content)" /> }
      @case ('stats')            { <app-stats-block             [data]="$any(block?.content)" /> }
      @case ('cards')            { <app-cards-block             [data]="$any(block?.content)" /> }
      @case ('pillars')          { <app-pillars-block           [data]="$any(block?.content)" /> }
      @case ('faq')              { <app-faq-block               [data]="$any(block?.content)" /> }
      @case ('ctaStrip')         { <app-cta-strip-block         [data]="$any(block?.content)" /> }
      @case ('featuredCourses')  { <app-featured-courses-block  [data]="$any(block?.content)" /> }
      @case ('ourPeople')        { <app-our-people-block        [data]="$any(block?.content)" /> }
      @case ('contactForm')      { <app-contact-form-block      [data]="$any(block?.content)" /> }
    }
  `,
})
export class BlockRendererComponent {
  @Input() block?: AnyBlock;
}
