import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { COURSES, CATEGORIES, MODULES, COHORTS } from '../home/data';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- PAGE INTRO -->
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">Course catalogue</span>
        <h1>240+ accredited programmes across <em>eight disciplines</em>.</h1>
        <p>Every course leads to a credential you can put on your CV. Browse by category or jump straight to the featured programmes below.</p>
      </div>
    </section>

    <!-- CATEGORIES -->
    <section id="categories">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Browse by discipline</span>
            <h2 style="margin-top:18px">Eight disciplines, one awarding body.</h2>
          </div>
          <p>From compliance through cutting-edge AI — every course is delivered by a practitioner who has been there.</p>
        </div>
        <div class="cats">
          <a *ngFor="let c of categories" class="cat" routerLink=".">
            <div class="cat-icon">{{ c.code }}</div>
            <h3>{{ c.name }}</h3>
            <p>{{ c.desc }}</p>
            <div class="count"><span>{{ c.count }}</span></div>
          </a>
        </div>
      </div>
    </section>

    <!-- COURSE GRID -->
    <section>
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Featured</span>
            <h2 style="margin-top:18px">This month's <em>most-enrolled</em> programmes.</h2>
          </div>
          <p>Six trending courses across our most popular pathways. New cohorts opening monthly.</p>
        </div>
        <div class="courses" [attr.data-style]="cardStyle()">
          <a *ngFor="let c of courses; let i = index" class="card" [attr.data-style]="cardStyle()" routerLink=".">
            <div class="thumb">
              <div class="thumb-fill" [attr.data-tone]="c.tone">
                <span class="next-cohort">{{ cohorts[i] }}</span>
                <div class="glyph">{{ c.glyph }}</div>
                <span class="tag" *ngIf="c.tag">{{ c.tag }}</span>
              </div>
            </div>
            <div class="body">
              <div class="meta-row">
                <span class="pill">{{ c.category }}</span>
                <span>· {{ c.level }}</span>
              </div>
              <h3>{{ c.title }}</h3>
              <p>{{ c.desc }}</p>
              <div class="footer">
                <span class="price">{{ c.price }}</span>
                <span class="duration">{{ c.duration }}</span>
              </div>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- DETAIL PREVIEW -->
    <section id="detail">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Inside a programme</span>
            <h2 style="margin-top:18px">What every <em>course</em> actually looks like.</h2>
          </div>
          <p>A peek inside our flagship AI programme. Modules, mentor support, capstone — and a single all-inclusive price.</p>
        </div>
        <div class="detail">
          <div class="detail-main">
            <span class="eyebrow">AI &amp; Data · Advanced</span>
            <h3 style="margin-top:12px">Applied Generative AI for Business Leaders</h3>
            <p>A five-day applied programme combining live workshops, mentor 1:1s, and a real capstone deployed against your organisation's data. Built for senior managers and directors moving from AI-curious to AI-shipping.</p>
            <div class="detail-modules">
              <div *ngFor="let m of modules" class="detail-module">
                <span class="ix">{{ m.ix }}</span>
                <span class="name">{{ m.name }}</span>
                <span class="len">{{ m.len }}</span>
              </div>
            </div>
          </div>
          <aside class="detail-side">
            <div class="price-big">£2,495</div>
            <div class="price-sub">All-inclusive · VAT, exam, materials</div>
            <a class="btn btn-primary" routerLink="/contact" style="width:100%">Reserve a seat</a>
            <a class="btn btn-ghost" routerLink="/contact" style="width:100%;margin-top:8px">Download brochure</a>
            <div class="stat-list">
              <div class="row"><span>Duration</span><b>5 days</b></div>
              <div class="row"><span>Format</span><b>Live virtual</b></div>
              <div class="row"><span>Cohort size</span><b>≤ 18 learners</b></div>
              <div class="row"><span>Next start</span><b>11 May 2026</b></div>
              <div class="row"><span>Certificate</span><b>UIA · CPD-Cert</b></div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-intro {
      padding: clamp(40px, 6vw, 88px) 0 clamp(32px, 4vw, 56px);
    }
    .page-intro h1 {
      font-size: clamp(40px, 5vw, 72px);
      line-height: 1.04;
      letter-spacing: -0.03em;
      margin: 18px 0 18px;
      font-weight: 400;
      max-width: 16ch;
    }
    .page-intro h1 em { font-style: italic; color: var(--gold-deep); font-weight: 400; }
    .page-intro p { color: var(--ink-2); max-width: 60ch; font-size: 17px; margin: 0; }
  `],
})
export class CoursesComponent {
  courses = COURSES;
  categories = CATEGORIES;
  modules = MODULES;
  cohorts = COHORTS;
  cardStyle = signal<'classic' | 'minimal' | 'editorial'>('classic');
}
