import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { QuillModule } from 'ngx-quill';

import {
  AnyBlock,
  HeroContent,
  RichTextContent,
  TwoColumnContent,
  StatsContent,
  CardsContent,
  PillarsContent,
  FaqContent,
  CtaStripContent,
  FeaturedCoursesContent,
  OurPeopleContent,
  ContactFormContent,
} from '../../blocks/block-types';

/**
 * Renders the right inline form for whatever block kind is passed in. Emits
 * a new `content` object whenever any field changes — the parent page editor
 * folds the change back into the blocks list and the page becomes dirty.
 */
@Component({
  selector: 'app-block-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    QuillModule,
  ],
  template: `
    @switch (block?.type) {

      <!-- ───────── HERO ───────── -->
      @case ('hero') {
        <div class="grid">
          <label class="f"><span>Eyebrow</span>
            <input [(ngModel)]="heroContent.eyebrow" (ngModelChange)="emit()" />
          </label>
          <label class="f"><span>Title — line 1</span>
            <input [(ngModel)]="heroContent.titleLine1" (ngModelChange)="emit()" />
          </label>
          <label class="f"><span>Title — line 2 (accent)</span>
            <input [(ngModel)]="heroContent.titleLine2" (ngModelChange)="emit()" />
          </label>
          <label class="f full"><span>Lead paragraph</span>
            <quill-editor [(ngModel)]="heroContent.lead" (ngModelChange)="emit()" [styles]="{ 'min-height': '90px' }"></quill-editor>
          </label>
          <label class="f"><span>Primary button label</span>
            <input [(ngModel)]="heroContent.primaryCtaLabel" (ngModelChange)="emit()" />
          </label>
          <label class="f"><span>Primary button link</span>
            <input [(ngModel)]="heroContent.primaryCtaHref" (ngModelChange)="emit()" placeholder="/contact" />
          </label>
          <label class="f"><span>Secondary button label</span>
            <input [(ngModel)]="heroContent.secondaryCtaLabel" (ngModelChange)="emit()" />
          </label>
          <label class="f"><span>Secondary button link</span>
            <input [(ngModel)]="heroContent.secondaryCtaHref" (ngModelChange)="emit()" />
          </label>
          <div class="f full image-row">
            <span class="lbl">Image (optional)</span>
            <div class="image-preview" [class.empty]="!heroContent.imageUrl">
              @if (heroContent.imageUrl) {
                <img [src]="heroContent.imageUrl" alt="" />
              } @else {
                <mat-icon>image</mat-icon>
              }
            </div>
            <div class="image-actions">
              <button mat-stroked-button type="button" (click)="heroFile.click()" [disabled]="uploading">
                <mat-icon>upload</mat-icon> {{ uploading ? 'Processing…' : (heroContent.imageUrl ? 'Replace' : 'Upload') }}
              </button>
              @if (heroContent.imageUrl) {
                <button mat-stroked-button color="warn" type="button" (click)="clearHeroImage()">
                  <mat-icon>delete</mat-icon> Remove
                </button>
              }
            </div>
            <input #heroFile type="file" accept="image/*" (change)="onHeroFile($event)" hidden />
          </div>
        </div>
      }

      <!-- ───────── RICH TEXT ───────── -->
      @case ('richText') {
        <div class="grid">
          <label class="f full"><span>Body</span>
            <quill-editor [(ngModel)]="richTextContent.html" (ngModelChange)="emit()" [styles]="{ 'min-height': '180px' }"></quill-editor>
          </label>
          <mat-form-field appearance="outline" class="full">
            <mat-label>Width</mat-label>
            <mat-select [(ngModel)]="richTextContent.maxWidth" (ngModelChange)="emit()">
              <mat-option value="narrow">Narrow (60 chars)</mat-option>
              <mat-option value="default">Default</mat-option>
              <mat-option value="wide">Wide (full container)</mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      }

      <!-- ───────── TWO COLUMN ───────── -->
      @case ('twoColumn') {
        <div class="grid">
          <label class="f full"><span>Left column</span>
            <quill-editor [(ngModel)]="twoColumnContent.leftHtml" (ngModelChange)="emit()" [styles]="{ 'min-height': '140px' }"></quill-editor>
          </label>
          <label class="f full"><span>Right column</span>
            <quill-editor [(ngModel)]="twoColumnContent.rightHtml" (ngModelChange)="emit()" [styles]="{ 'min-height': '140px' }"></quill-editor>
          </label>
        </div>
      }

      <!-- ───────── STATS ───────── -->
      @case ('stats') {
        <div class="grid">
          @for (s of statsContent.items; track $index; let i = $index) {
            <div class="row">
              <label class="f"><span>Stat {{ i + 1 }} — number</span>
                <input [(ngModel)]="s.num" (ngModelChange)="emit()" />
              </label>
              <label class="f"><span>Stat {{ i + 1 }} — label</span>
                <input [(ngModel)]="s.label" (ngModelChange)="emit()" />
              </label>
              <button mat-icon-button color="warn" (click)="removeStat(i)" matTooltip="Remove">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
          }
          <button mat-stroked-button type="button" (click)="addStat()">
            <mat-icon>add</mat-icon> Add stat
          </button>
        </div>
      }

      <!-- ───────── CARDS ───────── -->
      @case ('cards') {
        <div class="grid">
          <label class="f"><span>Eyebrow</span>
            <input [(ngModel)]="cardsContent.eyebrow" (ngModelChange)="emit()" />
          </label>
          <label class="f"><span>Section title</span>
            <input [(ngModel)]="cardsContent.title" (ngModelChange)="emit()" />
          </label>
          <label class="f full"><span>Subhead</span>
            <textarea rows="2" [(ngModel)]="cardsContent.subhead" (ngModelChange)="emit()"></textarea>
          </label>
          @for (c of cardsContent.items; track $index; let i = $index) {
            <div class="sub-block">
              <div class="sub-head">
                <span class="sub-no">Card {{ i + 1 }}</span>
                <span class="spacer"></span>
                <button mat-icon-button (click)="moveCard(i, -1)" [disabled]="i === 0" matTooltip="Move up"><mat-icon>arrow_upward</mat-icon></button>
                <button mat-icon-button (click)="moveCard(i, 1)" [disabled]="i === cardsContent.items.length - 1" matTooltip="Move down"><mat-icon>arrow_downward</mat-icon></button>
                <button mat-icon-button color="warn" (click)="removeCard(i)" matTooltip="Remove"><mat-icon>delete</mat-icon></button>
              </div>
              <div class="sub-grid">
                <label class="f"><span>Title</span><input [(ngModel)]="c.title" (ngModelChange)="emit()" /></label>
                <label class="f"><span>CTA label (optional)</span><input [(ngModel)]="c.ctaLabel" (ngModelChange)="emit()" /></label>
                <label class="f full"><span>Body</span><textarea rows="3" [(ngModel)]="c.body" (ngModelChange)="emit()"></textarea></label>
                <label class="f"><span>CTA link</span><input [(ngModel)]="c.ctaHref" (ngModelChange)="emit()" /></label>
                <div class="f image-row">
                  <span class="lbl">Image (optional)</span>
                  <div class="image-preview" [class.empty]="!c.imageUrl">
                    @if (c.imageUrl) { <img [src]="c.imageUrl" alt="" /> } @else { <mat-icon>image</mat-icon> }
                  </div>
                  <div class="image-actions">
                    <button mat-stroked-button type="button" (click)="cardFileInput.click()" [disabled]="uploading">
                      <mat-icon>upload</mat-icon> {{ uploading ? 'Processing…' : (c.imageUrl ? 'Replace' : 'Upload') }}
                    </button>
                    @if (c.imageUrl) {
                      <button mat-stroked-button color="warn" type="button" (click)="c.imageUrl = null; emit()">
                        <mat-icon>delete</mat-icon> Remove
                      </button>
                    }
                    <input #cardFileInput type="file" accept="image/*" (change)="onCardFile($event, i)" hidden />
                  </div>
                </div>
              </div>
            </div>
          }
          <button mat-stroked-button type="button" (click)="addCard()">
            <mat-icon>add</mat-icon> Add card
          </button>
        </div>
      }

      <!-- ───────── PILLARS ───────── -->
      @case ('pillars') {
        <div class="grid">
          <label class="f"><span>Eyebrow</span><input [(ngModel)]="pillarsContent.eyebrow" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Title — line 1</span><input [(ngModel)]="pillarsContent.titleLine1" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Title — line 2 (accent)</span><input [(ngModel)]="pillarsContent.titleLine2" (ngModelChange)="emit()" /></label>
          <span></span>
          @for (p of pillarsContent.items; track $index; let i = $index) {
            <div class="sub-block">
              <div class="sub-head">
                <span class="sub-no">Pillar {{ i + 1 }}</span>
                <span class="spacer"></span>
                <button mat-icon-button (click)="movePillar(i, -1)" [disabled]="i === 0"><mat-icon>arrow_upward</mat-icon></button>
                <button mat-icon-button (click)="movePillar(i, 1)" [disabled]="i === pillarsContent.items.length - 1"><mat-icon>arrow_downward</mat-icon></button>
                <button mat-icon-button color="warn" (click)="removePillar(i)"><mat-icon>delete</mat-icon></button>
              </div>
              <div class="sub-grid">
                <label class="f full"><span>Title</span><input [(ngModel)]="p.title" (ngModelChange)="emit()" /></label>
                <label class="f full"><span>Bullets (one per line)</span><textarea rows="5" [(ngModel)]="p.bullets" (ngModelChange)="emit()"></textarea></label>
              </div>
            </div>
          }
          <button mat-stroked-button type="button" (click)="addPillar()"><mat-icon>add</mat-icon> Add pillar</button>
        </div>
      }

      <!-- ───────── FAQ ───────── -->
      @case ('faq') {
        <div class="grid">
          <label class="f"><span>Eyebrow</span><input [(ngModel)]="faqContent.eyebrow" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Section title</span><input [(ngModel)]="faqContent.title" (ngModelChange)="emit()" /></label>
          @for (q of faqContent.items; track $index; let i = $index) {
            <div class="sub-block">
              <div class="sub-head">
                <span class="sub-no">Q&amp;A {{ i + 1 }}</span>
                <span class="spacer"></span>
                <button mat-icon-button (click)="moveFaq(i, -1)" [disabled]="i === 0"><mat-icon>arrow_upward</mat-icon></button>
                <button mat-icon-button (click)="moveFaq(i, 1)" [disabled]="i === faqContent.items.length - 1"><mat-icon>arrow_downward</mat-icon></button>
                <button mat-icon-button color="warn" (click)="removeFaq(i)"><mat-icon>delete</mat-icon></button>
              </div>
              <div class="sub-grid">
                <label class="f full"><span>Question</span><input [(ngModel)]="q.question" (ngModelChange)="emit()" /></label>
                <label class="f full"><span>Answer</span><textarea rows="3" [(ngModel)]="q.answer" (ngModelChange)="emit()"></textarea></label>
              </div>
            </div>
          }
          <button mat-stroked-button type="button" (click)="addFaq()"><mat-icon>add</mat-icon> Add Q&amp;A</button>
        </div>
      }

      <!-- ───────── CTA STRIP ───────── -->
      @case ('ctaStrip') {
        <div class="grid">
          <label class="f"><span>Eyebrow</span><input [(ngModel)]="ctaContent.eyebrow" (ngModelChange)="emit()" /></label>
          <span></span>
          <label class="f"><span>Title — line 1</span><input [(ngModel)]="ctaContent.titleLine1" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Title — line 2 (accent)</span><input [(ngModel)]="ctaContent.titleLine2" (ngModelChange)="emit()" /></label>
          <label class="f full"><span>Body</span>
            <quill-editor [(ngModel)]="ctaContent.body" (ngModelChange)="emit()" [styles]="{ 'min-height': '90px' }"></quill-editor>
          </label>
          <label class="f"><span>Primary button label</span><input [(ngModel)]="ctaContent.primaryCtaLabel" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Primary button link</span><input [(ngModel)]="ctaContent.primaryCtaHref" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Secondary button label</span><input [(ngModel)]="ctaContent.secondaryCtaLabel" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Secondary button link</span><input [(ngModel)]="ctaContent.secondaryCtaHref" (ngModelChange)="emit()" /></label>
        </div>
      }

      <!-- ───────── FEATURED COURSES (data-driven) ───────── -->
      @case ('featuredCourses') {
        <div class="grid">
          <p class="hint full">This block pulls courses live from the Courses admin. Tweak the heading and how many cards to show — the data is always fresh.</p>
          <label class="f"><span>Eyebrow</span><input [(ngModel)]="featuredCoursesContent.eyebrow" (ngModelChange)="emit()" /></label>
          <span></span>
          <label class="f"><span>Title — line 1</span><input [(ngModel)]="featuredCoursesContent.titleLine1" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Title — line 2 (accent)</span><input [(ngModel)]="featuredCoursesContent.titleLine2" (ngModelChange)="emit()" /></label>
          <label class="f full"><span>Subhead</span><textarea rows="2" [(ngModel)]="featuredCoursesContent.subhead" (ngModelChange)="emit()"></textarea></label>
          <label class="f"><span>Show only Featured courses</span>
            <select [(ngModel)]="featuredCoursesContent.featuredOnly" (ngModelChange)="emit()">
              <option [ngValue]="true">Yes (recommended for home page)</option>
              <option [ngValue]="false">No — show all courses</option>
            </select>
          </label>
          <label class="f"><span>Max number of cards</span><input type="number" min="1" max="24" [(ngModel)]="featuredCoursesContent.limit" (ngModelChange)="emit()" /></label>
          <label class="f"><span>"View all" link label</span><input [(ngModel)]="featuredCoursesContent.viewAllLabel" (ngModelChange)="emit()" /></label>
          <label class="f"><span>"View all" link href</span><input [(ngModel)]="featuredCoursesContent.viewAllHref" (ngModelChange)="emit()" placeholder="/courses" /></label>
        </div>
      }

      <!-- ───────── OUR PEOPLE (data-driven) ───────── -->
      @case ('ourPeople') {
        <div class="grid">
          <p class="hint full">This block pulls team members live from the Our People admin. Photos, names and bios come straight from there.</p>
          <label class="f"><span>Eyebrow</span><input [(ngModel)]="ourPeopleContent.eyebrow" (ngModelChange)="emit()" /></label>
          <span></span>
          <label class="f"><span>Title — line 1</span><input [(ngModel)]="ourPeopleContent.titleLine1" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Title — line 2 (accent)</span><input [(ngModel)]="ourPeopleContent.titleLine2" (ngModelChange)="emit()" /></label>
          <label class="f full"><span>Lead paragraph</span>
            <quill-editor [(ngModel)]="ourPeopleContent.lead" (ngModelChange)="emit()" [styles]="{ 'min-height': '90px' }"></quill-editor>
          </label>
          <label class="f"><span>Max number to show (0 = all)</span><input type="number" min="0" max="100" [(ngModel)]="ourPeopleContent.limit" (ngModelChange)="emit()" /></label>
        </div>
      }

      <!-- ───────── CONTACT FORM (data-driven) ───────── -->
      @case ('contactForm') {
        <div class="grid">
          <p class="hint full">Renders the same contact form as the original /contact page. Submissions land in the admin's Contact form inbox.</p>
          <label class="f"><span>Eyebrow</span><input [(ngModel)]="contactFormContent.eyebrow" (ngModelChange)="emit()" /></label>
          <span></span>
          <label class="f"><span>Title — line 1</span><input [(ngModel)]="contactFormContent.titleLine1" (ngModelChange)="emit()" /></label>
          <label class="f"><span>Title — line 2 (accent)</span><input [(ngModel)]="contactFormContent.titleLine2" (ngModelChange)="emit()" /></label>
          <label class="f full"><span>Lead paragraph</span>
            <quill-editor [(ngModel)]="contactFormContent.lead" (ngModelChange)="emit()" [styles]="{ 'min-height': '90px' }"></quill-editor>
          </label>
          <div class="sub-block">
            <div class="sub-head"><span class="sub-no">Side panel — contact details</span></div>
            <div class="sub-grid">
              <label class="f"><span>Heading line 1</span><input [(ngModel)]="contactFormContent.sideTitle" (ngModelChange)="emit()" /></label>
              <label class="f"><span>Heading line 2 (accent)</span><input [(ngModel)]="contactFormContent.sideTitleAccent" (ngModelChange)="emit()" /></label>
              <label class="f full"><span>Lead</span><textarea rows="3" [(ngModel)]="contactFormContent.sideLead" (ngModelChange)="emit()"></textarea></label>
              <label class="f"><span>Location</span><input [(ngModel)]="contactFormContent.sideLocation" (ngModelChange)="emit()" /></label>
              <label class="f"><span>Email</span><input [(ngModel)]="contactFormContent.sideEmail" (ngModelChange)="emit()" /></label>
              <label class="f"><span>Phone</span><input [(ngModel)]="contactFormContent.sidePhone" (ngModelChange)="emit()" /></label>
              <label class="f"><span>Website</span><input [(ngModel)]="contactFormContent.sideWebsite" (ngModelChange)="emit()" /></label>
              <label class="f full"><span>Recognition line</span><input [(ngModel)]="contactFormContent.sideRecognition" (ngModelChange)="emit()" /></label>
            </div>
          </div>
        </div>
      }
    }
  `,
  styles: [`
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 18px; }
    @media (max-width: 700px) { .grid { grid-template-columns: 1fr; } }
    .f { display: grid; gap: 6px; }
    .f.full { grid-column: 1 / -1; }
    .f > span { font-size: 12.5px; color: var(--ink-2); font-weight: 500; }
    .f input, .f textarea {
      background: var(--bg-2); border: 1px solid var(--line); border-radius: 9px;
      padding: 10px 12px; font: inherit; font-size: 14px; color: var(--ink);
      outline: none; transition: border-color 0.12s, box-shadow 0.12s;
    }
    .f input:focus, .f textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent);
    }
    .f textarea { resize: vertical; line-height: 1.5; font-family: var(--f-body); }
    .f select {
      background: var(--bg-2); border: 1px solid var(--line); border-radius: 9px;
      padding: 10px 12px; font: inherit; font-size: 14px; color: var(--ink); outline: none;
    }
    .f select:focus { border-color: var(--primary); box-shadow: 0 0 0 4px color-mix(in oklab, var(--primary) 12%, transparent); }
    p.hint { font-size: 12.5px; color: var(--ink-3); line-height: 1.5; margin: 0; padding: 8px 12px; background: var(--bg-2); border-left: 3px solid var(--gold); border-radius: 0 6px 6px 0; }
    p.hint.full { grid-column: 1 / -1; }
    .row { display: grid; grid-template-columns: 1fr 1fr 40px; gap: 14px; align-items: end; grid-column: 1 / -1; }
    @media (max-width: 700px) { .row { grid-template-columns: 1fr; } }

    .sub-block {
      grid-column: 1 / -1;
      background: var(--bg-2); border: 1px solid var(--line);
      border-radius: 12px; padding: 16px 18px;
    }
    .sub-head { display: flex; align-items: center; gap: 6px; margin-bottom: 12px; }
    .sub-head .spacer { flex: 1; }
    .sub-no { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--gold-deep); }
    .sub-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 700px) { .sub-grid { grid-template-columns: 1fr; } }

    .image-row { grid-template-columns: 100px 1fr; display: grid; gap: 14px; align-items: start; }
    .image-row .lbl { grid-column: 1 / -1; font-size: 12.5px; color: var(--ink-2); font-weight: 500; }
    .image-preview {
      width: 100px; height: 70px; border-radius: 8px; overflow: hidden;
      background: var(--bg-2); border: 1px solid var(--line);
      display: grid; place-items: center;
    }
    .image-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .image-preview.empty mat-icon { color: var(--ink-4); }
    .image-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .image-actions button mat-icon { margin-right: 4px; font-size: 16px; }

    :host ::ng-deep .ql-toolbar.ql-snow { border: 1px solid var(--line); border-radius: 9px 9px 0 0; background: var(--bg-2); }
    :host ::ng-deep .ql-container.ql-snow { border: 1px solid var(--line); border-top: 0; border-radius: 0 0 9px 9px; font: inherit; font-size: 14px; background: white; color: var(--ink); }
    :host ::ng-deep .ql-editor { line-height: 1.55; }
    :host ::ng-deep .ql-editor.ql-blank::before { color: var(--ink-3); font-style: normal; }
  `],
})
export class BlockEditorComponent {
  @Input() block?: AnyBlock;
  @Output() contentChange = new EventEmitter<unknown>();

  uploading = false;

  // Typed getters so the template doesn't drown in $any() casts.
  get heroContent(): HeroContent { return (this.block?.content as HeroContent) ?? {}; }
  get richTextContent(): RichTextContent { return (this.block?.content as RichTextContent) ?? {}; }
  get twoColumnContent(): TwoColumnContent { return (this.block?.content as TwoColumnContent) ?? {}; }
  get statsContent(): StatsContent {
    const c = (this.block?.content as StatsContent) ?? { items: [] };
    if (!c.items) c.items = [];
    return c;
  }
  get cardsContent(): CardsContent {
    const c = (this.block?.content as CardsContent) ?? { items: [] };
    if (!c.items) c.items = [];
    return c;
  }
  get pillarsContent(): PillarsContent {
    const c = (this.block?.content as PillarsContent) ?? { items: [] };
    if (!c.items) c.items = [];
    return c;
  }
  get faqContent(): FaqContent {
    const c = (this.block?.content as FaqContent) ?? { items: [] };
    if (!c.items) c.items = [];
    return c;
  }
  get ctaContent(): CtaStripContent { return (this.block?.content as CtaStripContent) ?? {}; }
  get featuredCoursesContent(): FeaturedCoursesContent { return (this.block?.content as FeaturedCoursesContent) ?? {}; }
  get ourPeopleContent(): OurPeopleContent { return (this.block?.content as OurPeopleContent) ?? {}; }
  get contactFormContent(): ContactFormContent { return (this.block?.content as ContactFormContent) ?? {}; }

  emit() { this.contentChange.emit(this.block?.content); }

  // Stats helpers
  addStat() { this.statsContent.items.push({ num: '', label: '' }); this.emit(); }
  removeStat(i: number) { this.statsContent.items.splice(i, 1); this.emit(); }

  // Cards helpers
  addCard() { this.cardsContent.items.push({ title: 'New card', body: '' }); this.emit(); }
  removeCard(i: number) { this.cardsContent.items.splice(i, 1); this.emit(); }
  moveCard(i: number, delta: number) { this.swap(this.cardsContent.items, i, delta); this.emit(); }

  // Pillars helpers
  addPillar() { this.pillarsContent.items.push({ title: 'New pillar', bullets: '' }); this.emit(); }
  removePillar(i: number) { this.pillarsContent.items.splice(i, 1); this.emit(); }
  movePillar(i: number, delta: number) { this.swap(this.pillarsContent.items, i, delta); this.emit(); }

  // FAQ helpers
  addFaq() { this.faqContent.items.push({ question: '', answer: '' }); this.emit(); }
  removeFaq(i: number) { this.faqContent.items.splice(i, 1); this.emit(); }
  moveFaq(i: number, delta: number) { this.swap(this.faqContent.items, i, delta); this.emit(); }

  // Image upload (used by Hero and Cards)
  async onHeroFile(ev: Event) {
    const url = await this.processFile(ev);
    if (url !== null) { this.heroContent.imageUrl = url; this.emit(); }
  }
  clearHeroImage() { this.heroContent.imageUrl = null; this.emit(); }
  async onCardFile(ev: Event, i: number) {
    const url = await this.processFile(ev);
    if (url !== null) { this.cardsContent.items[i].imageUrl = url; this.emit(); }
  }

  private async processFile(ev: Event): Promise<string | null> {
    const file = (ev.target as HTMLInputElement).files?.[0];
    (ev.target as HTMLInputElement).value = '';
    if (!file || !file.type.startsWith('image/')) return null;
    if (file.size > 10 * 1024 * 1024) return null;
    this.uploading = true;
    try {
      return await resizeImage(file, 1200, 0.85);
    } finally {
      this.uploading = false;
    }
  }

  private swap<T>(arr: T[], i: number, delta: number) {
    const j = i + delta;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

async function resizeImage(file: File, maxWidth: number, quality: number): Promise<string> {
  const dataUrl = await new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(new Error('read failed'));
    r.readAsDataURL(file);
  });
  const img: HTMLImageElement = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('decode failed'));
    i.src = dataUrl;
  });
  const ratio = Math.min(1, maxWidth / img.naturalWidth);
  const w = Math.max(1, Math.round(img.naturalWidth * ratio));
  const h = Math.max(1, Math.round(img.naturalHeight * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}
