import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-admin-help',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatExpansionModule],
  template: `
    <header class="page-head">
      <div>
        <h1>Help &amp; Learn</h1>
        <p>A short guide to running the UK Innovation Academy website. Skim the sections — every concept has a worked example.</p>
      </div>
    </header>

    <!-- TABLE OF CONTENTS -->
    <nav class="toc">
      <a href="#overview">Overview of the admin</a>
      <a href="#anatomy">Anatomy of a page</a>
      <a href="#pages">Editing page text</a>
      <a href="#richtext">Rich-text editor</a>
      <a href="#custom-sections">Custom sections</a>
      <a href="#preview">Preview &amp; save</a>
      <a href="#courses">Courses &amp; images</a>
      <a href="#people">Our People</a>
      <a href="#categories">Categories</a>
      <a href="#topstrip">Top strip (ticker)</a>
      <a href="#contact">Contact submissions</a>
      <a href="#tips">Tips &amp; FAQ</a>
    </nav>

    <!-- ───────────── OVERVIEW ───────────── -->
    <section id="overview" class="block">
      <h2>1 · Overview of the admin</h2>
      <p>The left sidebar groups your work into sections. Each one controls a different part of the public site:</p>

      <div class="grid-2">
        <div class="kv"><b>Dashboard</b><span>Snapshot of recent activity.</span></div>
        <div class="kv"><b>Categories</b><span>Course categories used as filters on /courses.</span></div>
        <div class="kv"><b>Courses</b><span>Add, edit, feature, price &amp; upload an image per course.</span></div>
        <div class="kv"><b>Our People</b><span>Team members shown on /our-people (name, role, bio, photo).</span></div>
        <div class="kv"><b>Pages</b><span>Every page's text — Home, About, Contact, etc. Editable per block.</span></div>
        <div class="kv"><b>Top strip</b><span>The scrolling ticker at the very top of every public page.</span></div>
        <div class="kv"><b>Contact form</b><span>Read-only — submissions sent through the contact page.</span></div>
        <div class="kv"><b>Help &amp; Learn</b><span>This guide.</span></div>
      </div>
    </section>

    <!-- ───────────── ANATOMY ───────────── -->
    <section id="anatomy" class="block">
      <h2>2 · Anatomy of a page</h2>
      <p>Most pages are built from the same small set of building blocks. Once you understand these, every page edit looks the same.</p>

      <div class="anatomy">
        <div class="anatomy-preview">
          <div class="ap-eyebrow">— EYEBROW</div>
          <div class="ap-title">
            <span>Title — line 1 </span>
            <span class="ap-italic">title — line 2 <em>(accent).</em></span>
          </div>
          <p class="ap-lead">Lead paragraph — the short, larger paragraph that sits directly under the title and introduces the section.</p>
          <div class="ap-body">
            <p>Body paragraph 1. This is the longer, more detailed copy. You can have several paragraphs, bullet lists, links — anything the rich-text editor supports.</p>
            <p>Body paragraph 2. Press <b>Enter</b> in the editor to start a new paragraph.</p>
          </div>
          <div class="ap-cta">
            <span class="ap-btn-primary">Primary CTA</span>
            <span class="ap-btn-ghost">Secondary CTA</span>
          </div>
        </div>

        <ol class="anatomy-key">
          <li>
            <b>Eyebrow</b> — short label above the title (UPPERCASE, monospace, gold).
            Used to categorise the section. Example: <code>WHO WE ARE</code> or <code>OFFICIAL CISCO PARTNER</code>.
          </li>
          <li>
            <b>Title — line 1</b> — the first part of the big heading. Plain.
          </li>
          <li>
            <b>Title — line 2</b> — the second part of the big heading. Often used for an accent word in italic, but you have full control via the editor.
          </li>
          <li>
            <b>Lead paragraph</b> — the larger introductory sentence(s) under the title.
          </li>
          <li>
            <b>Body / Paragraph fields</b> — longer-form copy. Multiple paragraphs welcome.
          </li>
          <li>
            <b>CTA strip</b> — the call-to-action block at the bottom of a page with two buttons (Primary + Secondary) and labels + links.
          </li>
        </ol>
      </div>

      <div class="callout">
        <mat-icon>tips_and_updates</mat-icon>
        <div>
          <b>Worked example — About page intro:</b><br />
          Eyebrow: <code>EXECUTIVE SUMMARY</code><br />
          Title line 1: <code>About</code><br />
          Title line 2: <code>UK Innovation Academy.</code><br />
          Lead: <code>UK Innovation Academy (UKIA) is a United Kingdom–based international organisation at the forefront of executive education…</code>
        </div>
      </div>
    </section>

    <!-- ───────────── PAGES ───────────── -->
    <section id="pages" class="block">
      <h2>3 · Editing page text</h2>
      <p>Every public page has its own card under <a routerLink="/admin/pages"><b>Pages</b></a>. Click a page to open the editor.</p>
      <ol class="steps">
        <li>Open <b>Pages</b> in the sidebar.</li>
        <li>Click the page you want to edit (e.g. <i>About</i>).</li>
        <li>The form is split into sections (<i>Intro</i>, <i>Story</i>, <i>CTA strip</i> …) — each maps to a visible block on the public page.</li>
        <li>Edit the fields. Plain text fields are a single input; rich fields show a toolbar.</li>
        <li>Click <b>Preview</b> to open the public page in a new tab with your unsaved edits applied.</li>
        <li>When you are happy, click <b>Save changes</b>. The change is live immediately — refresh the public page to see it.</li>
        <li>Click <b>Reset to defaults</b> to revert the page to the original copy. (Then Save to publish the reset.)</li>
      </ol>
    </section>

    <!-- ───────────── RICH TEXT ───────────── -->
    <section id="richtext" class="block">
      <h2>4 · The rich-text editor</h2>
      <p>Body, lead, title and paragraph fields have a toolbar that lets you style the text. Plain fields (button labels, links, eyebrows, prices, numbers) stay as simple inputs.</p>

      <div class="toolbar-ref">
        <div><b>Normal</b> · Heading 1 · Heading 2 · Heading 3</div>
        <div><b>Small / Normal / Large / Huge</b> — text size</div>
        <div><b>B</b> · <i>I</i> · <u>U</u> · <s>S</s> — bold / italic / underline / strike</div>
        <div><b>A▾</b> · <b>▭▾</b> — text colour and background colour</div>
        <div>≡ — alignment (left, center, right, justify)</div>
        <div>1. · • — numbered &amp; bullet lists</div>
        <div>🔗 — insert link · ❝ — blockquote</div>
        <div><b>Tx</b> — clear all formatting from the selection</div>
      </div>

      <div class="callout">
        <mat-icon>keyboard</mat-icon>
        <div>
          <b>Keyboard shortcuts in the editor:</b><br />
          <code>Enter</code> → start a new paragraph (with spacing).<br />
          <code>Shift + Enter</code> → line break inside the same paragraph (no spacing).<br />
          <code>Ctrl + B</code> / <code>Ctrl + I</code> / <code>Ctrl + U</code> → bold / italic / underline.<br />
          <code>Ctrl + Z</code> → undo.
        </div>
      </div>

      <h3>Example — adding emphasis to a title</h3>
      <p>If you want <i>"Excellence <span style="color:#a37b00;font-style:italic">Without Borders</span>"</i>:</p>
      <ol class="steps">
        <li>In Title line 1, type <code>Excellence</code>.</li>
        <li>In Title line 2, type <code>Without Borders</code>, select the words, click the <b>I</b> button for italic and the <b>A▾</b> button to pick a gold colour.</li>
      </ol>
      <p class="muted">If the client later asks to drop the gold/italic look, just clear it with <b>Tx</b>. Nothing is hard-coded any more.</p>
    </section>

    <!-- ───────────── CUSTOM SECTIONS ───────────── -->
    <section id="custom-sections" class="block">
      <h2>5 · Adding your own sections to a page</h2>
      <p>Every page has a <b>Custom sections</b> block at the bottom of its editor. Use this to add anything that isn't in the standard form — testimonials, announcements, extra story blocks, etc.</p>
      <ol class="steps">
        <li>Scroll to the bottom of any page editor.</li>
        <li>Click <b>Add section</b>.</li>
        <li>Fill in: <b>Eyebrow</b> (optional), <b>Title — line 1</b>, <b>Title — line 2</b>, <b>Body</b> (rich text), and optionally a <b>CTA label + link</b>.</li>
        <li>Use the up/down arrows to reorder. Use the trash icon to remove.</li>
        <li>Save the page. The new sections render at the bottom of the public page in the order you set.</li>
      </ol>
    </section>

    <!-- ───────────── PREVIEW & SAVE ───────────── -->
    <section id="preview" class="block">
      <h2>6 · Preview vs Save — what's the difference?</h2>
      <div class="grid-2">
        <div class="kv">
          <b><mat-icon class="inline">visibility</mat-icon> Preview</b>
          <span>Opens the public page in a new tab with your unsaved edits applied locally. Nothing is published. Other visitors keep seeing the old version. An amber banner appears at the top of the preview tab; click "Exit preview" or just close the tab to leave.</span>
        </div>
        <div class="kv">
          <b><mat-icon class="inline">save</mat-icon> Save changes</b>
          <span>Publishes the edits. They go live immediately on ukinnovationacademy.co.uk — visitors will see the new copy on their next page load.</span>
        </div>
      </div>
    </section>

    <!-- ───────────── COURSES ───────────── -->
    <section id="courses" class="block">
      <h2>7 · Courses (with image upload)</h2>
      <p>Manage every programme card shown on the home page and on <code>/courses</code>.</p>
      <ol class="steps">
        <li>Open <a routerLink="/admin/courses"><b>Courses</b></a>.</li>
        <li>Click <b>New course</b> — fill in Title, Slug (URL-friendly, e.g. <code>applied-gen-ai</code>), Category, Summary, Price, Duration.</li>
        <li><b>Course image</b>: click <b>Upload</b>, pick a JPG/PNG/WebP. The image is auto-resized to 1200px wide JPEG so it stays light. Preview appears next to the button. Click <b>Remove</b> to clear.</li>
        <li><b>Featured on homepage</b>: toggle on to show the course in the home page featured grid.</li>
        <li><b>Show price on public site</b>: toggle off and the card shows <i>"Enquire"</i> instead of the £ amount.</li>
        <li>Click <b>Create</b> or <b>Save changes</b>.</li>
      </ol>
      <p class="muted">If a course has no image, the public card falls back to a coloured letter tile (e.g. "AD" for an AI &amp; Data course).</p>
    </section>

    <!-- ───────────── OUR PEOPLE ───────────── -->
    <section id="people" class="block">
      <h2>8 · Our People (team page)</h2>
      <p>Manage the team members shown on <code>/our-people</code>.</p>
      <ol class="steps">
        <li>Open <a routerLink="/admin/people"><b>Our People</b></a>.</li>
        <li>Click <b>New person</b>.</li>
        <li>Fill in <b>Name</b>, <b>Role / Specialism</b> (e.g. "Director of Executive Education"), and a short <b>Bio</b> (2–4 sentences).</li>
        <li><b>Sort order</b>: lower numbers appear first. Use 10, 20, 30… so you have room to slot people in later.</li>
        <li><b>Photo</b>: upload a square-ish headshot — auto-resized to 800px wide.</li>
        <li>Save. The new card appears on /our-people instantly.</li>
      </ol>
      <p class="muted">No photo? A coloured tile with the person's initials is shown instead.</p>

      <p>You can also tweak the page intro / "Our team" block / CTA text via <b>Pages → Our People</b>.</p>
    </section>

    <!-- ───────────── CATEGORIES ───────────── -->
    <section id="categories" class="block">
      <h2>9 · Categories</h2>
      <p>Categories drive the filter sidebar on <code>/courses</code> and the small "AI &amp; Data" pill on each course card.</p>
      <ol class="steps">
        <li>Open <a routerLink="/admin/categories"><b>Categories</b></a>.</li>
        <li>Click <b>New category</b>. Fill in <b>Name</b> (e.g. "AI &amp; Data"), <b>Slug</b> (URL-safe, e.g. <code>ai-and-data</code>), short <b>Description</b>, and <b>Sort order</b>.</li>
        <li>When creating a course, you can pick this category from the dropdown.</li>
      </ol>
    </section>

    <!-- ───────────── TOP STRIP ───────────── -->
    <section id="topstrip" class="block">
      <h2>10 · Top strip (the scrolling ticker)</h2>
      <p>This is the thin dark bar at the very top of every public page. Use it for short, repeating announcements.</p>
      <ol class="steps">
        <li>Open <a routerLink="/admin/ticker"><b>Top strip</b></a>.</li>
        <li>Click <b>New item</b>. Type a short message (one sentence is ideal, e.g. <i>"Established 2011 · Oxford, United Kingdom"</i>).</li>
        <li><b>Sort order</b>: lower numbers scroll past first.</li>
        <li>Save. The ticker rebuilds on the next public page load.</li>
      </ol>
    </section>

    <!-- ───────────── CONTACT FORM ───────────── -->
    <section id="contact" class="block">
      <h2>11 · Contact form submissions</h2>
      <p>Read-only inbox of every enquiry sent through the public <code>/contact</code> form.</p>
      <ol class="steps">
        <li>Open <a routerLink="/admin/submissions"><b>Contact form</b></a>.</li>
        <li>Each row shows name, email, company (if given), the message, and timestamp.</li>
        <li>Click into a row to read the full message.</li>
      </ol>
    </section>

    <!-- ───────────── TIPS ───────────── -->
    <section id="tips" class="block">
      <h2>12 · Tips &amp; FAQ</h2>

      <mat-accordion>
        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>I saved but the public site still shows old text?</mat-panel-title></mat-expansion-panel-header>
          <p>The site usually updates instantly. If you saved a moment ago and still see old text, hard-refresh the public page (Ctrl + Shift + R) — your browser may be caching the page.</p>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>How big can a course / person image be?</mat-panel-title></mat-expansion-panel-header>
          <p>Pick anything up to 10MB. The admin resizes it automatically (course images → 1200px wide, person photos → 800px wide) and encodes them as JPEG before saving, so the DB stays small and the site stays fast. JPG, PNG and WebP are all accepted.</p>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>What does <i>"eyebrow"</i> mean on the design?</mat-panel-title></mat-expansion-panel-header>
          <p>It's the small UPPERCASE text in monospace gold that sits above a heading — like a category label. Examples: <code>EXECUTIVE SUMMARY</code>, <code>CORE SERVICE PILLARS</code>, <code>WHY THESE CREDENTIALS MATTER</code>.</p>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>Title — line 1 vs Title — line 2: what's the difference?</mat-panel-title></mat-expansion-panel-header>
          <p>They render as one heading on the page, with a space between them. The two-field split lets you style each part independently — bold/italic/colour/size — using the rich-text editor.</p>
          <p>Worked example on the About page: line 1 = <code>About</code>, line 2 = <code>UK Innovation Academy.</code> The whole thing reads as one h1.</p>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>How do I add a paragraph inside a body field?</mat-panel-title></mat-expansion-panel-header>
          <p>In any rich-text body field, just press <b>Enter</b>. A new paragraph starts with proper spacing. If you only want a line break without the gap, press <b>Shift + Enter</b>.</p>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>I see "Preview mode" amber banner everywhere — how do I get out?</mat-panel-title></mat-expansion-panel-header>
          <p>Click <b>Exit preview</b> in the banner, or close that browser tab. Preview only lives in the tab you opened it from — other visitors never see your unsaved edits.</p>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>Where do I change menu / footer links?</mat-panel-title></mat-expansion-panel-header>
          <p>The main top-nav links (Courses, Certificates, About, Our People, Contact) are wired in code. Footer text and contact details are editable via <b>Pages → Footer</b>. If you need new nav items added, ask the developer to wire them.</p>
        </mat-expansion-panel>

        <mat-expansion-panel>
          <mat-expansion-panel-header><mat-panel-title>How do I sign out?</mat-panel-title></mat-expansion-panel-header>
          <p>Top-right of the admin — click your email, then <b>Sign out</b>.</p>
        </mat-expansion-panel>
      </mat-accordion>
    </section>

    <footer class="page-foot">
      <p>Anything missing from this guide? Tell the developer and we'll add it here.</p>
    </footer>
  `,
  styles: [`
    :host { display: block; max-width: 980px; }

    .page-head { margin-bottom: 28px; }
    .page-head h1 { font-family: var(--f-display); font-size: 34px; font-weight: 500; letter-spacing: -0.02em; margin: 0 0 8px; }
    .page-head p { color: var(--ink-3); margin: 0; font-size: 15px; max-width: 70ch; }

    .toc {
      display: flex; flex-wrap: wrap; gap: 8px 10px;
      background: white; border: 1px solid var(--line);
      border-radius: 14px; padding: 16px 18px;
      margin-bottom: 36px;
    }
    .toc a {
      font-family: var(--f-mono);
      font-size: 11.5px; letter-spacing: 0.06em; text-transform: uppercase;
      color: var(--ink-2);
      background: var(--bg-2); border: 1px solid var(--line-2);
      padding: 5px 10px; border-radius: 999px;
      text-decoration: none;
    }
    .toc a:hover { background: white; color: var(--primary); border-color: var(--primary); }

    .block {
      background: white;
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 28px 30px;
      margin-bottom: 22px;
      scroll-margin-top: 24px;
    }
    .block h2 {
      font-family: var(--f-display);
      font-size: 22px; font-weight: 500;
      letter-spacing: -0.015em;
      margin: 0 0 14px;
      color: var(--ink);
    }
    .block h3 {
      font-family: var(--f-display); font-size: 17px;
      font-weight: 500; letter-spacing: -0.01em;
      margin: 22px 0 10px;
    }
    .block p { color: var(--ink-2); font-size: 14.5px; line-height: 1.6; margin: 0 0 12px; max-width: 78ch; }
    .block p.muted { color: var(--ink-3); font-size: 13.5px; }
    .block a { color: var(--primary); text-decoration: underline; }
    .block code {
      font-family: var(--f-mono); font-size: 12.5px;
      background: var(--bg-2); border: 1px solid var(--line-2);
      padding: 1px 6px; border-radius: 5px;
      color: var(--ink);
    }

    .grid-2 {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 12px; margin-top: 8px;
    }
    @media (max-width: 720px) { .grid-2 { grid-template-columns: 1fr; } }
    .kv {
      display: flex; flex-direction: column; gap: 4px;
      background: var(--bg-2); border: 1px solid var(--line-2);
      padding: 14px 16px; border-radius: 12px;
    }
    .kv b { font-size: 13.5px; color: var(--ink); display: inline-flex; align-items: center; gap: 6px; }
    .kv b mat-icon.inline { font-size: 16px; width: 16px; height: 16px; color: var(--primary); }
    .kv span { color: var(--ink-2); font-size: 13px; line-height: 1.5; }

    /* ───── Anatomy diagram ───── */
    .anatomy {
      display: grid; grid-template-columns: 1.05fr 1fr;
      gap: 28px; align-items: start;
      margin-top: 16px;
    }
    @media (max-width: 900px) { .anatomy { grid-template-columns: 1fr; } }

    .anatomy-preview {
      background: var(--bg-2);
      border: 1px solid var(--line-2);
      border-radius: 14px;
      padding: 28px 28px 30px;
      position: relative;
    }
    .ap-eyebrow {
      font-family: var(--f-mono); font-size: 10.5px;
      letter-spacing: 0.14em; color: var(--gold-deep);
      margin-bottom: 14px;
    }
    .ap-title {
      font-family: var(--f-display);
      font-size: 28px; font-weight: 500;
      letter-spacing: -0.025em; line-height: 1.1;
      margin-bottom: 14px;
      color: var(--ink);
    }
    .ap-title .ap-italic em { color: var(--gold-deep); font-style: italic; font-weight: 400; }
    .ap-lead {
      font-size: 15px; color: var(--ink-2);
      line-height: 1.55; margin: 0 0 16px;
      max-width: 48ch;
    }
    .ap-body p {
      font-size: 13.5px; color: var(--ink-3);
      line-height: 1.55; margin: 0 0 10px;
      max-width: 52ch;
    }
    .ap-cta { display: flex; gap: 10px; margin-top: 18px; }
    .ap-btn-primary, .ap-btn-ghost {
      font-size: 12.5px; padding: 8px 14px;
      border-radius: 8px; font-weight: 500;
    }
    .ap-btn-primary { background: var(--ink); color: white; }
    .ap-btn-ghost { background: white; color: var(--ink); border: 1px solid var(--line); }

    .anatomy-key { padding-left: 22px; margin: 0; }
    .anatomy-key li {
      padding: 0 0 14px;
      color: var(--ink-2);
      font-size: 14px; line-height: 1.6;
    }
    .anatomy-key li b { color: var(--ink); }

    .callout {
      display: grid; grid-template-columns: 32px 1fr;
      gap: 14px; align-items: start;
      background: color-mix(in oklab, var(--gold) 8%, white);
      border: 1px solid color-mix(in oklab, var(--gold) 30%, white);
      border-radius: 12px;
      padding: 14px 18px;
      margin: 18px 0 4px;
      color: var(--ink-2);
      font-size: 13.5px; line-height: 1.6;
    }
    .callout mat-icon { color: var(--gold-deep); }
    .callout b { color: var(--ink); }

    .steps { padding-left: 22px; margin: 0; }
    .steps li {
      color: var(--ink-2);
      font-size: 14px; line-height: 1.65;
      padding: 0 0 8px;
      max-width: 78ch;
    }
    .steps li b { color: var(--ink); }

    .toolbar-ref {
      background: var(--bg-2);
      border: 1px solid var(--line-2);
      border-radius: 12px;
      padding: 14px 18px;
      display: grid; gap: 8px;
      font-size: 13.5px; color: var(--ink-2);
      line-height: 1.55;
      margin: 8px 0 16px;
    }
    .toolbar-ref b { color: var(--ink); }

    mat-accordion { display: block; margin-top: 10px; }
    mat-expansion-panel { box-shadow: none !important; border: 1px solid var(--line); margin-bottom: 8px; border-radius: 10px !important; overflow: hidden; }
    mat-expansion-panel mat-panel-title { font-weight: 500; color: var(--ink); }
    mat-expansion-panel p { font-size: 13.5px; color: var(--ink-2); margin: 0 0 8px; }
    mat-expansion-panel p:last-child { margin-bottom: 0; }

    .page-foot {
      margin-top: 32px;
      padding: 20px 0;
      border-top: 1px solid var(--line-2);
      color: var(--ink-3);
      font-size: 12.5px;
      text-align: center;
    }
    .page-foot p { margin: 0; }
  `],
})
export class AdminHelpComponent {}
