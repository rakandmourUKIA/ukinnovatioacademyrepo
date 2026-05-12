import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { QUOTES, TRUST_ORGS, POSTS } from '../home/data';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-intro">
      <div class="wrap">
        <span class="eyebrow">About</span>
        <h1>A British training firm built for <em>global</em> outcomes.</h1>
        <p>Founded in Manchester in 2014. Today we deliver accredited and bespoke training across four UK centres, regional partners across EMEA and APAC, and online — to individuals, FTSE-listed firms and the public sector.</p>
      </div>
    </section>

    <!-- ABOUT -->
    <section id="about">
      <div class="wrap about">
        <div>
          <span class="eyebrow">Our story</span>
          <h2 style="margin-top:18px">Outcomes over <em>video libraries</em>.</h2>
          <p>UK Innovation Academy was set up by former L&amp;D directors who were tired of watching colleagues finish online courses no closer to a promotion. Our programmes are cohort-led, mentor-supported, and assessed against the same competency frameworks used by the industries we train.</p>
          <div class="about-stats">
            <div class="about-stat"><div class="num">2014</div><div class="lbl">Founded in Manchester</div></div>
            <div class="about-stat"><div class="num">47</div><div class="lbl">Countries served</div></div>
            <div class="about-stat"><div class="num">96<em>%</em></div><div class="lbl">First-attempt pass rate</div></div>
            <div class="about-stat"><div class="num">820<em>+</em></div><div class="lbl">Enterprise clients</div></div>
          </div>
        </div>
        <div class="about-visual">
          <img class="crest-bg" src="assets/uia-mark.png" alt="" />
          <div class="lbl">Manchester · London · Edinburgh · Birmingham · Dubai · Singapore</div>
        </div>
      </div>
    </section>

    <!-- TRUST -->
    <section>
      <div class="wrap trust">
        <div class="trust-bar">
          <span class="lbl">Trusted by global enterprise teams</span>
          <div class="logos">
            <span *ngFor="let o of trustOrgs" class="logo">{{ o }}</span>
          </div>
        </div>
      </div>

      <div class="wrap accred">
        <div class="accred-inner">
          <div class="label">
            <b>Accredited &amp; recognised globally</b>
            Our certificates carry credentials from internationally recognised awarding bodies.
          </div>
          <div class="accred-badges">
            <span class="accred-badge"><i></i>Ofqual UK</span>
            <span class="accred-badge"><i></i>CPD Certified</span>
            <span class="accred-badge"><i></i>PeopleCert</span>
            <span class="accred-badge"><i></i>IOSH Approved</span>
            <span class="accred-badge"><i></i>City &amp; Guilds</span>
          </div>
        </div>
      </div>
    </section>

    <!-- TESTIMONIALS -->
    <section id="testimonials">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Learner voices</span>
            <h2 style="margin-top:18px">What <em>professionals</em> say after they finish.</h2>
          </div>
          <p>Verified reviews from learners across our enterprise and individual cohorts in 47 countries.</p>
        </div>
        <div class="quotes">
          <div *ngFor="let q of quotes" class="quote">
            <div class="stars">{{ q.stars }}</div>
            <blockquote>{{ q.text }}</blockquote>
            <div class="who">
              <div class="avatar">{{ q.initials }}</div>
              <div>
                <div class="name">{{ q.name }}</div>
                <div class="role">{{ q.role }}</div>
              </div>
              <div class="country">{{ q.country }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- INSIGHTS -->
    <section id="blog">
      <div class="wrap">
        <div class="section-head">
          <div>
            <span class="eyebrow">Insights</span>
            <h2 style="margin-top:18px">Field notes from the <em>L&amp;D frontline</em>.</h2>
          </div>
          <p>Research, frameworks and case studies on how organisations are upskilling for what's next.</p>
        </div>
        <div class="blog">
          <article *ngFor="let p of posts" class="post">
            <div class="meta"><span>{{ p.cat }}</span><span>{{ p.date }}</span></div>
            <h3>{{ p.title }}</h3>
            <p>{{ p.desc }}</p>
            <a class="read" routerLink=".">Read article</a>
          </article>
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
export class AboutComponent {
  quotes = QUOTES;
  trustOrgs = TRUST_ORGS;
  posts = POSTS;
}
