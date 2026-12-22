// import {
//   ChangeDetectionStrategy,
//   Component,
//   HostListener,
//   Injectable,
//   ViewEncapsulation,
//   computed,
//   inject,
//   signal,
// } from '@angular/core';
// import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
// import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// import { Observable, Subject, debounceTime, distinctUntilChanged, map } from 'rxjs';
//
// /* =====================================================================
//    CONFIG – change only this line if your backend runs elsewhere
//    ===================================================================== */
// const API_URL = 'http://localhost:8080/api/products';
//
// /* =====================================================================
//    MODELS (match the `products` table)
//    ===================================================================== */
// export interface Product {
//   id: number;
//   name: string;
//   description: string;
//   price: number;
// }
// export type ProductPayload = Omit<Product, 'id'>;
//
// interface Toast {
//   id: number;
//   type: 'success' | 'error';
//   text: string;
// }
//
// /* One shared image for every product (inline SVG, no external file needed) */
// const PRODUCT_IMAGE =
//   'data:image/svg+xml,' +
//   encodeURIComponent(
//     '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
//     '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
//     '<stop offset="0" stop-color="#e0e7ff"/><stop offset="1" stop-color="#fef3c7"/></linearGradient></defs>' +
//     '<rect width="400" height="300" fill="url(#g)"/>' +
//     '<g fill="none" stroke="#4338ca" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">' +
//     '<path d="M140 120h120l20 110H120z" fill="#ffffff"/>' +
//     '<path d="M165 120v-15a35 35 0 0 1 70 0v15"/></g>' +
//     '<circle cx="170" cy="165" r="7" fill="#4338ca"/><circle cx="230" cy="165" r="7" fill="#4338ca"/>' +
//     '</svg>'
//   );
//
// /* =====================================================================
//    SERVICE – all HTTP calls live here
//    ===================================================================== */
// @Injectable({ providedIn: 'root' })
// export class ProductService {
//   private readonly http = inject(HttpClient);
//
//   getAll(): Observable<Product[]> {
//     return this.http.get<Product[] | { content: Product[] }>(API_URL).pipe(
//       map((res) => (Array.isArray(res) ? res : res?.content ?? []))
//     );
//   }
//
//   getById(id: number): Observable<Product> {
//     return this.http.get<Product>(`${API_URL}/${id}`);
//   }
//
//   create(payload: ProductPayload): Observable<Product> {
//     return this.http.post<Product>(API_URL, payload);
//   }
//
//   update(id: number, payload: ProductPayload): Observable<Product> {
//     return this.http.put<Product>(`${API_URL}/${id}`, payload);
//   }
//
//   delete(id: number): Observable<void> {
//     return this.http.delete<void>(`${API_URL}/${id}`);
//   }
// }
//
// /* Turns any HTTP failure into a friendly message (never shows stack traces) */
// function toMessage(err: unknown, fallback: string): string {
//   if (!(err instanceof HttpErrorResponse)) return fallback;
//   if (err.status === 0) {
//     return 'Cannot reach the server. Check your connection and that the backend is running.';
//   }
//   const body = err.error;
//   if (typeof body === 'string' && body.length > 0 && body.length < 200 && !body.includes('<')) return body;
//   if (body && typeof body === 'object') {
//     if (typeof body.message === 'string' && body.message) return body.message;
//     if (Array.isArray(body.errors)) {
//       const parts = body.errors
//         .map((e: unknown) =>
//           typeof e === 'string' ? e : (e as { defaultMessage?: string; message?: string })?.defaultMessage ??
//             (e as { message?: string })?.message
//         )
//         .filter(Boolean);
//       if (parts.length) return parts.join(', ');
//     }
//     if (body.errors && typeof body.errors === 'object') {
//       const parts = Object.values(body.errors).filter((v) => typeof v === 'string');
//       if (parts.length) return parts.join(', ');
//     }
//   }
//   if (err.status === 404) return 'This product was not found. It may have been deleted.';
//   if (err.status === 400) return 'Please check the product details and try again.';
//   if (err.status >= 500) return 'The server had a problem. Please try again in a moment.';
//   return fallback;
// }
//
// /* =====================================================================
//    APP COMPONENT
//    ===================================================================== */
// @Component({
//   selector: 'app-root',
//   standalone: true,
//   imports: [ReactiveFormsModule],
//   changeDetection: ChangeDetectionStrategy.OnPush,
//   encapsulation: ViewEncapsulation.None,
//   template: `
//     <a class="skip-link" href="#main">Skip to content</a>
//
//     <!-- ================= HEADER ================= -->
//     <header class="header" [class.scrolled]="scrolled()">
//       <div class="container header__inner">
//         <a href="#home" class="brand" aria-label="CurdKart home" (click)="closeMenu()">
//           <span class="brand__logo" aria-hidden="true">C</span>
//           <span class="brand__name">Curd<span>Kart</span></span>
//         </a>
//
//         <form class="search" role="search" (submit)="onSearchSubmit($event)">
//           <label for="header-search" class="visually-hidden">Search products</label>
//           <svg class="search__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
//             <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
//               d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
//           </svg>
//           <input id="header-search" type="search" placeholder="Search products…" autocomplete="off"
//             [value]="searchText()" (input)="onSearchInput($event)" />
//           <button type="submit" class="search__btn">Search</button>
//         </form>
//
//         <nav class="nav" aria-label="Main navigation">
//           <a href="#home" [class.active]="activeLink() === 'home'" (click)="activeLink.set('home')">Home</a>
//           <a href="#products" [class.active]="activeLink() === 'products'" (click)="activeLink.set('products')">Products</a>
//         </nav>
//
//         <button type="button" class="admin-btn" [class.on]="adminMode()" (click)="toggleAdmin()"
//           [attr.aria-pressed]="adminMode()" title="Toggle admin mode">
//           <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
//             <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
//               d="M12 3l8 3v6c0 4.5-3.2 8.3-8 9-4.8-.7-8-4.5-8-9V6z" />
//           </svg>
//           <span>{{ adminMode() ? 'Admin on' : 'Admin' }}</span>
//         </button>
//
//         <button class="burger" type="button" (click)="toggleMenu()"
//           [attr.aria-expanded]="menuOpen()" aria-controls="mobile-menu" aria-label="Toggle menu">
//           <span [class.open]="menuOpen()"></span>
//         </button>
//       </div>
//
//       <div id="mobile-menu" class="mobile" [class.open]="menuOpen()">
//         <div class="container mobile__inner">
//           <a href="#home" (click)="activeLink.set('home'); closeMenu()">Home</a>
//           <a href="#products" (click)="activeLink.set('products'); closeMenu()">Products</a>
//         </div>
//       </div>
//     </header>
//
//     <main id="main">
//       <!-- ================= HERO ================= -->
//       <section class="hero" id="home">
//         <div class="container hero__inner">
//           <div class="hero__copy">
//             <span class="pill reveal" style="--i: 0">New season · Fresh arrivals</span>
//             <h1 class="reveal" style="--i: 1">Shop smarter with <span class="grad">CurdKart</span></h1>
//             <p class="reveal" style="--i: 2">
//               Discover quality products at honest prices. Browse, search and find exactly
//               what you need, with a smooth experience on every device.
//             </p>
//             <div class="hero__cta reveal" style="--i: 3">
//               <a href="#products" class="btn btn-primary" (click)="activeLink.set('products')">Shop Now</a>
//               <a href="#why" class="btn btn-outline">Why CurdKart</a>
//             </div>
//             <ul class="hero__stats reveal" style="--i: 4">
//               <li><strong>100%</strong><span>Secure</span></li>
//               <li><strong>24/7</strong><span>Support</span></li>
//               <li><strong>Fast</strong><span>Delivery</span></li>
//             </ul>
//           </div>
//
//           <div class="hero__art reveal" style="--i: 2" aria-hidden="true">
//             <div class="blob"></div>
//             <div class="mock mock--main">
//               <div class="mock__img"></div>
//               <div class="mock__line w70"></div>
//               <div class="mock__line w40"></div>
//               <div class="mock__btn"></div>
//             </div>
//             <div class="mock mock--float f1"><span>⭐ 4.8</span><small>Top rated</small></div>
//             <div class="mock mock--float f2"><span>🎁 Offers</span><small>Every week</small></div>
//           </div>
//         </div>
//       </section>
//
//       <!-- ================= HIGHLIGHTS ================= -->
//       <section class="container highlights" id="why" aria-label="Why shop with us">
//         @for (h of highlights; track h.title; let i = $index) {
//           <article class="highlight reveal" [style.--i]="i">
//             <span class="highlight__icon" aria-hidden="true">{{ h.icon }}</span>
//             <h3>{{ h.title }}</h3>
//             <p>{{ h.text }}</p>
//           </article>
//         }
//       </section>
//
//       <!-- ================= PRODUCTS ================= -->
//       <section class="container products" id="products">
//         <div class="section-head">
//           <div>
//             <h2>Our products</h2>
//             <p>
//               @if (query()) {
//                 {{ filtered().length }} result(s) for “{{ query() }}”
//               } @else {
//                 Fresh picks from our catalogue
//               }
//             </p>
//           </div>
//           @if (adminMode()) {
//             <button type="button" class="btn btn-primary" (click)="openForm()">+ Add Product</button>
//           }
//         </div>
//
//         @if (adminMode()) {
//           <div class="admin-banner" role="status">
//             <strong>Admin mode.</strong> You can add, edit and delete products. Changes are saved to the database.
//           </div>
//         }
//
//         @if (loading()) {
//           <div class="grid" aria-busy="true" aria-label="Loading products">
//             @for (n of skeletons; track n) {
//               <article class="pcard">
//                 <div class="pcard__img skeleton"></div>
//                 <div class="pcard__body">
//                   <div class="skeleton sk-line"></div>
//                   <div class="skeleton sk-line short"></div>
//                   <div class="skeleton sk-btn"></div>
//                 </div>
//               </article>
//             }
//           </div>
//         } @else if (loadError()) {
//           <div class="state state--error" role="alert">
//             <div class="state__icon">⚠️</div>
//             <h3>We couldn't load the products</h3>
//             <p>{{ loadError() }}</p>
//             <button type="button" class="btn btn-primary" (click)="load()">Try again</button>
//           </div>
//         } @else if (products().length === 0) {
//           <div class="state">
//             <div class="state__icon">🛍️</div>
//             <h3>No products yet</h3>
//             <p>The catalogue is empty right now.</p>
//             @if (adminMode()) {
//               <button type="button" class="btn btn-primary" (click)="openForm()">+ Add the first product</button>
//             }
//           </div>
//         } @else if (filtered().length === 0) {
//           <div class="state">
//             <div class="state__icon">🔍</div>
//             <h3>No products found</h3>
//             <p>Nothing matches “{{ query() }}”. Try a different word.</p>
//             <button type="button" class="btn btn-outline" (click)="clearSearch()">Clear search</button>
//           </div>
//         } @else {
//           <div class="grid">
//             @for (p of filtered(); track p.id; let i = $index) {
//               <article class="pcard reveal" [style.--i]="i % 8">
//                 <div class="pcard__imgwrap">
//                   <img class="pcard__img" [src]="image" [alt]="p.name" loading="lazy" width="400" height="300" />
//                 </div>
//                 <div class="pcard__body">
//                   <h3 class="pcard__name">{{ p.name }}</h3>
//                   <p class="pcard__desc">{{ p.description }}</p>
//                   <div class="pcard__price">{{ money(p.price) }}</div>
//                   <div class="pcard__actions">
//                     <button type="button" class="btn btn-outline btn-sm" (click)="openDetails(p)">View Details</button>
//                     @if (adminMode()) {
//                       <button type="button" class="icon-btn" (click)="openForm(p)"
//                         [attr.aria-label]="'Edit ' + p.name" title="Edit">✏️</button>
//                       <button type="button" class="icon-btn danger" (click)="deleteTarget.set(p)"
//                         [attr.aria-label]="'Delete ' + p.name" title="Delete">🗑️</button>
//                     }
//                   </div>
//                 </div>
//               </article>
//             }
//           </div>
//         }
//       </section>
//
//       <!-- ================= CTA ================= -->
//       <section class="container cta">
//         <div class="cta__box">
//           <div>
//             <h2>Ready to find your next favourite?</h2>
//             <p>Explore the full collection and use search to jump straight to what you need.</p>
//           </div>
//           <a href="#products" class="btn btn-primary">View all products</a>
//         </div>
//       </section>
//     </main>
//
//     <!-- ================= FOOTER ================= -->
//     <footer class="footer">
//       <div class="container footer__grid">
//         <div class="footer__brand">
//           <a href="#home" class="logo">Curd<span>Kart</span></a>
//           <p>Quality products, honest prices and a shopping experience that feels effortless.</p>
//         </div>
//         <nav aria-label="Shop">
//           <h4>Shop</h4>
//           <a href="#home">Home</a>
//           <a href="#products">All products</a>
//         </nav>
//         <nav aria-label="Support">
//           <h4>Support</h4>
//           <a href="mailto:support@curdkart.example">Contact us</a>
//           <a href="#home">Shipping &amp; returns</a>
//           <a href="#home">Privacy policy</a>
//         </nav>
//       </div>
//       <div class="footer__bottom">
//         <div class="container"><small>© {{ year }} CurdKart. All rights reserved.</small></div>
//       </div>
//     </footer>
//
//     <!-- ================= DETAILS MODAL ================= -->
//     @if (detailsOpen()) {
//       <div class="overlay" (click)="closeDetails()">
//         <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="details-title" (click)="$event.stopPropagation()">
//           <button type="button" class="dialog__close" (click)="closeDetails()" aria-label="Close">✕</button>
//           @if (detailsLoading()) {
//             <div class="skeleton" style="height: 220px; margin-bottom: 16px"></div>
//             <div class="skeleton sk-line"></div>
//             <div class="skeleton sk-line short"></div>
//           } @else if (detailsError()) {
//             <div class="state state--error" role="alert">
//               <div class="state__icon">⚠️</div>
//               <p>{{ detailsError() }}</p>
//             </div>
//           } @else {
//             @if (details(); as d) {
//               <img class="dialog__img" [src]="image" [alt]="d.name" />
//               <h2 id="details-title">{{ d.name }}</h2>
//               <div class="pcard__price big">{{ money(d.price) }}</div>
//               <p class="dialog__desc">{{ d.description }}</p>
//               <div class="dialog__actions">
//                 <button type="button" class="btn btn-outline" (click)="closeDetails()">Back to Products</button>
//                 @if (adminMode()) {
//                   <button type="button" class="btn btn-primary" (click)="editFromDetails(d)">Edit</button>
//                 }
//               </div>
//             }
//           }
//         </div>
//       </div>
//     }
//
//     <!-- ================= ADD / EDIT MODAL ================= -->
//     @if (formOpen()) {
//       <div class="overlay" (click)="closeForm()">
//         <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="form-title" (click)="$event.stopPropagation()">
//           <button type="button" class="dialog__close" (click)="closeForm()" aria-label="Close">✕</button>
//           <h2 id="form-title">{{ editing() ? 'Edit product' : 'Add product' }}</h2>
//           <p class="muted">Fields marked <span class="req">*</span> are required.</p>
//
//           @if (formError()) {
//             <div class="form-error" role="alert">{{ formError() }}</div>
//           }
//
//           <form [formGroup]="form" (ngSubmit)="save()" novalidate>
//             <div class="field">
//               <label for="f-name">Name <span class="req">*</span></label>
//               <input id="f-name" type="text" formControlName="name" maxlength="255" autocomplete="off"
//                 [class.invalid]="fieldError('name')" />
//               @if (fieldError('name'); as e) { <small class="err">{{ e }}</small> }
//             </div>
//
//             <div class="field">
//               <label for="f-desc">Description</label>
//               <textarea id="f-desc" rows="3" formControlName="description" maxlength="255"
//                 [class.invalid]="fieldError('description')"></textarea>
//               @if (fieldError('description'); as e) { <small class="err">{{ e }}</small> }
//             </div>
//
//             <div class="field">
//               <label for="f-price">Price (₹) <span class="req">*</span></label>
//               <input id="f-price" type="number" inputmode="decimal" step="0.01" min="0" formControlName="price"
//                 [class.invalid]="fieldError('price')" />
//               @if (fieldError('price'); as e) { <small class="err">{{ e }}</small> }
//             </div>
//
//             <div class="dialog__actions">
//               <button type="button" class="btn btn-outline" (click)="closeForm()" [disabled]="saving()">Cancel</button>
//               <button type="submit" class="btn btn-primary" [disabled]="saving()">
//                 @if (saving()) { <span class="spinner"></span> Saving… } @else { {{ editing() ? 'Save changes' : 'Add product' }} }
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     }
//
//     <!-- ================= DELETE CONFIRMATION ================= -->
//     @if (deleteTarget(); as t) {
//       <div class="overlay" (click)="cancelDelete()">
//         <div class="dialog dialog--sm" role="alertdialog" aria-modal="true" aria-labelledby="del-title"
//           (click)="$event.stopPropagation()">
//           <h2 id="del-title">Delete this product?</h2>
//           <p>“{{ t.name }}” will be permanently removed. This cannot be undone.</p>
//           <div class="dialog__actions">
//             <button type="button" class="btn btn-outline" (click)="cancelDelete()" [disabled]="deleting()">Cancel</button>
//             <button type="button" class="btn btn-danger" (click)="confirmDelete()" [disabled]="deleting()">
//               @if (deleting()) { <span class="spinner"></span> Deleting… } @else { Delete }
//             </button>
//           </div>
//         </div>
//       </div>
//     }
//
//     <!-- ================= TOASTS ================= -->
//     <div class="toasts" aria-live="polite">
//       @for (t of toasts(); track t.id) {
//         <div class="toast" [class.toast--error]="t.type === 'error'" role="status">
//           <span>{{ t.type === 'success' ? '✓' : '!' }}</span> {{ t.text }}
//         </div>
//       }
//     </div>
//   `,
//   styles: [
//     `
//       /* ============ DESIGN TOKENS ============ */
//       :root {
//         --ck-primary: #4338ca;
//         --ck-primary-600: #3730a3;
//         --ck-primary-50: #eef2ff;
//         --ck-accent: #fef3c7;
//         --ck-bg: #ffffff;
//         --ck-surface: #f8fafc;
//         --ck-border: #e2e8f0;
//         --ck-text: #0f172a;
//         --ck-text-muted: #64748b;
//         --ck-success: #16a34a;
//         --ck-danger: #dc2626;
//         --ck-danger-50: #fef2f2;
//
//         --ck-radius-sm: 8px;
//         --ck-radius: 14px;
//         --ck-radius-lg: 24px;
//         --ck-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.06);
//         --ck-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
//         --ck-shadow-lg: 0 20px 48px rgba(67, 56, 202, 0.18);
//
//         --sp-1: 4px;
//         --sp-2: 8px;
//         --sp-3: 12px;
//         --sp-4: 16px;
//         --sp-5: 24px;
//         --sp-6: 32px;
//         --sp-7: 48px;
//         --sp-8: 72px;
//
//         --ck-font: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
//         --ck-header-h: 68px;
//         --ck-ease: cubic-bezier(0.22, 1, 0.36, 1);
//       }
//
//       /* ============ GLOBAL RESET ============ */
//       *, *::before, *::after { box-sizing: border-box; }
//       html { scroll-behavior: smooth; scroll-padding-top: 90px; -webkit-text-size-adjust: 100%; }
//       body {
//         margin: 0; font-family: var(--ck-font); color: var(--ck-text); background: var(--ck-bg);
//         line-height: 1.55; overflow-x: hidden; -webkit-font-smoothing: antialiased;
//       }
//       img { max-width: 100%; display: block; }
//       a { color: inherit; text-decoration: none; }
//       h1, h2, h3, h4 { line-height: 1.2; margin: 0 0 var(--sp-3); letter-spacing: -0.02em; }
//       p { margin: 0 0 var(--sp-4); }
//       :focus-visible { outline: 3px solid var(--ck-primary); outline-offset: 2px; border-radius: 4px; }
//
//       app-root { display: flex; flex-direction: column; min-height: 100vh; }
//       app-root main { flex: 1; }
//
//       .container { width: 100%; max-width: 1200px; margin-inline: auto; padding-inline: var(--sp-5); }
//       .visually-hidden { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
//       .skip-link { position: absolute; left: -999px; top: 8px; z-index: 300; background: var(--ck-primary); color: #fff; padding: 8px 16px; border-radius: 8px; }
//       .skip-link:focus { left: 8px; }
//       .muted { color: var(--ck-text-muted); }
//
//       /* ============ BUTTONS ============ */
//       .btn {
//         display: inline-flex; align-items: center; justify-content: center; gap: var(--sp-2);
//         min-height: 44px; padding: 0 var(--sp-5); font: inherit; font-weight: 600;
//         border: 1px solid transparent; border-radius: 999px; cursor: pointer;
//         transition: transform 0.2s var(--ck-ease), box-shadow 0.2s var(--ck-ease), background-color 0.2s, color 0.2s, border-color 0.2s;
//       }
//       .btn:hover { transform: translateY(-2px); }
//       .btn:active { transform: translateY(0) scale(0.98); }
//       .btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
//       .btn-sm { min-height: 40px; padding: 0 var(--sp-4); font-size: 0.92rem; }
//       .btn-primary { background: var(--ck-primary); color: #fff; box-shadow: 0 6px 16px rgba(67, 56, 202, 0.3); }
//       .btn-primary:hover:not(:disabled) { background: var(--ck-primary-600); box-shadow: var(--ck-shadow-lg); }
//       .btn-outline { background: #fff; color: var(--ck-primary); border-color: var(--ck-border); }
//       .btn-outline:hover:not(:disabled) { border-color: var(--ck-primary); background: var(--ck-primary-50); }
//       .btn-danger { background: var(--ck-danger); color: #fff; box-shadow: 0 6px 16px rgba(220, 38, 38, 0.25); }
//       .btn-danger:hover:not(:disabled) { background: #b91c1c; }
//
//       .icon-btn {
//         width: 40px; height: 40px; display: grid; place-items: center; font-size: 1rem; cursor: pointer;
//         background: #fff; border: 1px solid var(--ck-border); border-radius: 50%;
//         transition: transform 0.2s var(--ck-ease), background 0.2s, border-color 0.2s;
//       }
//       .icon-btn:hover { transform: translateY(-2px); background: var(--ck-primary-50); border-color: var(--ck-primary); }
//       .icon-btn.danger:hover { background: var(--ck-danger-50); border-color: var(--ck-danger); }
//
//       .spinner {
//         width: 16px; height: 16px; border-radius: 50%;
//         border: 2px solid rgba(255, 255, 255, 0.4); border-top-color: #fff;
//         animation: ck-spin 0.7s linear infinite;
//       }
//       @keyframes ck-spin { to { transform: rotate(360deg); } }
//
//       /* ============ ANIMATION HELPERS ============ */
//       @keyframes ck-fade-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
//       .reveal { opacity: 0; animation: ck-fade-up 0.7s var(--ck-ease) forwards; animation-delay: calc(var(--i, 0) * 70ms); }
//
//       @keyframes ck-shimmer { to { background-position: -200% 0; } }
//       .skeleton {
//         background: linear-gradient(90deg, #eef2f6 25%, #f8fafc 50%, #eef2f6 75%);
//         background-size: 200% 100%; animation: ck-shimmer 1.4s linear infinite; border-radius: var(--ck-radius-sm);
//       }
//
//       /* ============ HEADER ============ */
//       .header {
//         position: sticky; top: 0; z-index: 100; background: rgba(255, 255, 255, 0.85);
//         backdrop-filter: saturate(180%) blur(12px); border-bottom: 1px solid transparent;
//         transition: box-shadow 0.3s var(--ck-ease), border-color 0.3s, background 0.3s;
//       }
//       .header.scrolled { background: rgba(255, 255, 255, 0.96); border-color: var(--ck-border); box-shadow: var(--ck-shadow-sm); }
//       .header__inner { display: flex; align-items: center; gap: var(--sp-4); height: var(--ck-header-h); }
//
//       .brand { display: flex; align-items: center; gap: var(--sp-2); font-weight: 800; font-size: 1.35rem; letter-spacing: -0.03em; flex-shrink: 0; }
//       .brand__logo {
//         display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px;
//         background: linear-gradient(135deg, var(--ck-primary), #818cf8); color: #fff; font-size: 1.1rem;
//         transition: transform 0.3s var(--ck-ease);
//       }
//       .brand:hover .brand__logo { transform: rotate(-8deg) scale(1.06); }
//       .brand__name span { color: var(--ck-primary); }
//
//       .search { position: relative; flex: 1; display: flex; align-items: center; max-width: 520px; margin-inline: auto; }
//       .search__icon { position: absolute; left: 14px; color: var(--ck-text-muted); pointer-events: none; }
//       .search input {
//         width: 100%; height: 44px; padding: 0 96px 0 42px; font: inherit;
//         border: 1px solid var(--ck-border); border-radius: 999px; background: var(--ck-surface);
//         transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
//       }
//       .search input:focus { outline: none; background: #fff; border-color: var(--ck-primary); box-shadow: 0 0 0 4px var(--ck-primary-50); }
//       .search__btn {
//         position: absolute; right: 4px; height: 36px; padding: 0 16px; border: 0; border-radius: 999px;
//         background: var(--ck-primary); color: #fff; font: inherit; font-weight: 600; font-size: 0.9rem; cursor: pointer; transition: background 0.2s;
//       }
//       .search__btn:hover { background: var(--ck-primary-600); }
//
//       .nav { display: flex; gap: var(--sp-2); }
//       .nav a { padding: 8px 14px; font-weight: 600; color: var(--ck-text-muted); border-radius: 999px; transition: color 0.2s, background 0.2s; }
//       .nav a:hover { color: var(--ck-text); background: var(--ck-surface); }
//       .nav a.active { color: var(--ck-primary); background: var(--ck-primary-50); }
//
//       .admin-btn {
//         display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; flex-shrink: 0;
//         font: inherit; font-weight: 700; font-size: 0.9rem; color: var(--ck-text); background: #fff; cursor: pointer;
//         border: 1px solid var(--ck-border); border-radius: 999px;
//         transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.2s var(--ck-ease);
//       }
//       .admin-btn:hover { border-color: var(--ck-primary); color: var(--ck-primary); transform: translateY(-1px); }
//       .admin-btn.on { background: var(--ck-primary); color: #fff; border-color: var(--ck-primary); }
//
//       .burger { display: none; width: 44px; height: 44px; border: 0; background: transparent; cursor: pointer; position: relative; }
//       .burger span, .burger span::before, .burger span::after {
//         position: absolute; left: 11px; width: 22px; height: 2px; background: var(--ck-text); border-radius: 2px;
//         transition: transform 0.3s var(--ck-ease), background 0.2s;
//       }
//       .burger span { top: 21px; }
//       .burger span::before { content: ''; left: 0; top: -7px; }
//       .burger span::after { content: ''; left: 0; top: 7px; }
//       .burger span.open { background: transparent; }
//       .burger span.open::before { transform: translateY(7px) rotate(45deg); }
//       .burger span.open::after { transform: translateY(-7px) rotate(-45deg); }
//       .mobile { display: none; }
//
//       /* ============ HERO ============ */
//       .hero {
//         position: relative; overflow: hidden;
//         background:
//           radial-gradient(900px 400px at 85% -10%, var(--ck-primary-50), transparent 60%),
//           radial-gradient(700px 360px at 0% 100%, var(--ck-accent), transparent 60%), #fff;
//       }
//       .hero__inner { display: grid; grid-template-columns: 1.1fr 0.9fr; align-items: center; gap: var(--sp-7); padding-block: var(--sp-8); }
//       .pill { display: inline-block; padding: 6px 14px; margin-bottom: var(--sp-4); font-size: 0.85rem; font-weight: 600; color: var(--ck-primary); background: var(--ck-primary-50); border-radius: 999px; }
//       .hero h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); font-weight: 800; margin-bottom: var(--sp-4); }
//       .grad { background: linear-gradient(90deg, var(--ck-primary), #818cf8); -webkit-background-clip: text; background-clip: text; color: transparent; }
//       .hero__copy p { max-width: 520px; font-size: 1.1rem; color: var(--ck-text-muted); }
//       .hero__cta { display: flex; flex-wrap: wrap; gap: var(--sp-3); margin-top: var(--sp-5); }
//       .hero__stats { display: flex; gap: var(--sp-6); margin: var(--sp-6) 0 0; padding: 0; list-style: none; }
//       .hero__stats li { display: flex; flex-direction: column; }
//       .hero__stats strong { font-size: 1.4rem; }
//       .hero__stats span { font-size: 0.85rem; color: var(--ck-text-muted); }
//
//       .hero__art { position: relative; min-height: 380px; display: grid; place-items: center; }
//       .blob {
//         position: absolute; width: 340px; height: 340px; max-width: 90%; border-radius: 42% 58% 55% 45% / 50% 45% 55% 50%;
//         background: linear-gradient(135deg, #c7d2fe, #fde68a); animation: ck-morph 10s ease-in-out infinite alternate;
//       }
//       @keyframes ck-morph { to { border-radius: 58% 42% 45% 55% / 45% 55% 50% 50%; transform: rotate(12deg) scale(1.04); } }
//       .mock { position: relative; background: #fff; border-radius: var(--ck-radius); box-shadow: var(--ck-shadow); }
//       .mock--main { width: 240px; padding: var(--sp-4); transition: transform 0.4s var(--ck-ease); }
//       .mock--main:hover { transform: translateY(-6px) rotate(-1deg); }
//       .mock__img { height: 150px; border-radius: var(--ck-radius-sm); background: linear-gradient(135deg, var(--ck-primary-50), var(--ck-accent)); margin-bottom: var(--sp-3); }
//       .mock__line { height: 10px; border-radius: 6px; background: var(--ck-border); margin-bottom: var(--sp-2); }
//       .mock .w70 { width: 70%; }
//       .mock .w40 { width: 40%; }
//       .mock__btn { height: 34px; margin-top: var(--sp-3); border-radius: 999px; background: var(--ck-primary); }
//       .mock--float { position: absolute; display: flex; flex-direction: column; padding: var(--sp-3) var(--sp-4); font-weight: 700; animation: ck-bob 5s ease-in-out infinite; }
//       .mock--float small { font-weight: 500; color: var(--ck-text-muted); }
//       .f1.mock { top: 36px; right: 4%; }
//       .f2.mock { bottom: 40px; left: 2%; animation-delay: -2.5s; }
//       @keyframes ck-bob { 50% { transform: translateY(-10px); } }
//
//       /* ============ HIGHLIGHTS ============ */
//       .highlights { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--sp-5); margin-top: var(--sp-7); }
//       .highlight { padding: var(--sp-5); background: #fff; border: 1px solid var(--ck-border); border-radius: var(--ck-radius); transition: transform 0.3s var(--ck-ease), box-shadow 0.3s, border-color 0.3s; }
//       .highlight:hover { transform: translateY(-4px); box-shadow: var(--ck-shadow); border-color: var(--ck-primary-50); }
//       .highlight__icon { display: grid; place-items: center; width: 48px; height: 48px; margin-bottom: var(--sp-3); font-size: 1.4rem; background: var(--ck-primary-50); border-radius: 12px; }
//       .highlight h3 { font-size: 1.05rem; }
//       .highlight p { margin: 0; color: var(--ck-text-muted); font-size: 0.95rem; }
//
//       /* ============ PRODUCTS ============ */
//       .products { margin-top: var(--sp-8); }
//       .section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--sp-4); flex-wrap: wrap; margin-bottom: var(--sp-5); }
//       .section-head h2 { font-size: clamp(1.5rem, 3vw, 2rem); margin-bottom: var(--sp-1); }
//       .section-head p { color: var(--ck-text-muted); margin: 0; }
//       .admin-banner {
//         margin-bottom: var(--sp-5); padding: var(--sp-3) var(--sp-4); font-size: 0.92rem;
//         color: var(--ck-primary-600); background: var(--ck-primary-50); border: 1px dashed var(--ck-primary); border-radius: var(--ck-radius-sm);
//         animation: ck-fade-up 0.4s var(--ck-ease);
//       }
//       .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: var(--sp-5); }
//       .pcard {
//         display: flex; flex-direction: column; background: #fff; border: 1px solid var(--ck-border); border-radius: var(--ck-radius); overflow: hidden;
//         transition: transform 0.3s var(--ck-ease), box-shadow 0.3s, border-color 0.3s;
//       }
//       .pcard:hover { transform: translateY(-6px); box-shadow: var(--ck-shadow); border-color: var(--ck-primary-50); }
//       .pcard__imgwrap { overflow: hidden; aspect-ratio: 4 / 3; background: var(--ck-surface); }
//       .pcard__imgwrap .pcard__img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s var(--ck-ease); }
//       .pcard:hover .pcard__img { transform: scale(1.06); }
//       .pcard > .pcard__img { height: 190px; }
//       .pcard__body { display: flex; flex-direction: column; flex: 1; padding: var(--sp-4); }
//       .pcard__name { font-size: 1.1rem; margin-bottom: var(--sp-1); overflow-wrap: anywhere; }
//       .pcard__desc {
//         flex: 1; color: var(--ck-text-muted); font-size: 0.93rem; margin-bottom: var(--sp-3); overflow-wrap: anywhere;
//         display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
//       }
//       .pcard__price { font-size: 1.25rem; font-weight: 800; color: var(--ck-primary); margin-bottom: var(--sp-3); }
//       .pcard__price.big { font-size: 1.6rem; }
//       .pcard__actions { display: flex; align-items: center; gap: var(--sp-2); }
//       .pcard__actions .btn { flex: 1; }
//       .sk-line { height: 14px; margin-bottom: var(--sp-3); }
//       .sk-line.short { width: 55%; }
//       .sk-btn { height: 40px; border-radius: 999px; margin-top: var(--sp-4); }
//
//       .state { text-align: center; padding: var(--sp-7) var(--sp-5); background: var(--ck-surface); border: 1px dashed var(--ck-border); border-radius: var(--ck-radius); animation: ck-fade-up 0.4s var(--ck-ease); }
//       .state__icon { font-size: 2.4rem; margin-bottom: var(--sp-2); }
//       .state p { color: var(--ck-text-muted); }
//       .state--error { background: var(--ck-danger-50); border-color: #fecaca; }
//
//       /* ============ DIALOGS ============ */
//       .overlay {
//         position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; padding: var(--sp-4);
//         background: rgba(15, 23, 42, 0.5); backdrop-filter: blur(3px); animation: ck-fade 0.2s ease;
//       }
//       @keyframes ck-fade { from { opacity: 0; } to { opacity: 1; } }
//       @keyframes ck-pop { from { opacity: 0; transform: translateY(16px) scale(0.97); } to { opacity: 1; transform: none; } }
//       .dialog {
//         position: relative; width: 100%; max-width: 520px; max-height: 92vh; overflow-y: auto; padding: var(--sp-6);
//         background: #fff; border-radius: var(--ck-radius-lg); box-shadow: 0 30px 80px rgba(15, 23, 42, 0.3);
//         animation: ck-pop 0.3s var(--ck-ease);
//       }
//       .dialog--sm { max-width: 420px; }
//       .dialog__close {
//         position: absolute; top: 14px; right: 14px; width: 36px; height: 36px; border: 0; border-radius: 50%;
//         background: var(--ck-surface); cursor: pointer; font-size: 0.95rem; transition: background 0.2s;
//       }
//       .dialog__close:hover { background: var(--ck-border); }
//       .dialog__img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--ck-radius); margin-bottom: var(--sp-4); }
//       .dialog__desc { color: var(--ck-text-muted); overflow-wrap: anywhere; }
//       .dialog__actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--sp-3); margin-top: var(--sp-5); }
//
//       .field { margin-bottom: var(--sp-4); }
//       .field label { display: block; margin-bottom: 6px; font-weight: 600; font-size: 0.92rem; }
//       .req { color: var(--ck-danger); }
//       .field input, .field textarea {
//         width: 100%; padding: 12px 14px; font: inherit; color: inherit; resize: vertical;
//         border: 1px solid var(--ck-border); border-radius: var(--ck-radius-sm); background: #fff;
//         transition: border-color 0.2s, box-shadow 0.2s;
//       }
//       .field input:focus, .field textarea:focus { outline: none; border-color: var(--ck-primary); box-shadow: 0 0 0 4px var(--ck-primary-50); }
//       .field .invalid { border-color: var(--ck-danger); }
//       .err { display: block; margin-top: 4px; color: var(--ck-danger); font-size: 0.84rem; }
//       .form-error { margin-bottom: var(--sp-4); padding: var(--sp-3) var(--sp-4); color: #991b1b; background: var(--ck-danger-50); border: 1px solid #fecaca; border-radius: var(--ck-radius-sm); font-size: 0.92rem; }
//
//       /* ============ TOASTS ============ */
//       .toasts { position: fixed; right: var(--sp-4); bottom: var(--sp-4); z-index: 400; display: flex; flex-direction: column; gap: var(--sp-2); max-width: calc(100vw - 32px); }
//       @keyframes ck-slide-in { from { opacity: 0; transform: translateX(30px); } to { opacity: 1; transform: none; } }
//       .toast {
//         display: flex; align-items: center; gap: var(--sp-3); padding: 12px 16px; color: #fff; font-weight: 600; font-size: 0.92rem;
//         background: var(--ck-text); border-left: 4px solid var(--ck-success); border-radius: var(--ck-radius-sm);
//         box-shadow: var(--ck-shadow); animation: ck-slide-in 0.35s var(--ck-ease);
//       }
//       .toast--error { border-left-color: var(--ck-danger); }
//
//       /* ============ CTA ============ */
//       .cta { margin-top: var(--sp-8); }
//       .cta__box {
//         display: flex; align-items: center; justify-content: space-between; gap: var(--sp-5); padding: var(--sp-7) var(--sp-6); color: #fff;
//         background: linear-gradient(135deg, var(--ck-primary), #6366f1); border-radius: var(--ck-radius-lg);
//       }
//       .cta__box h2 { margin-bottom: var(--sp-2); }
//       .cta__box p { margin: 0; opacity: 0.9; }
//       .cta__box .btn-primary { background: #fff; color: var(--ck-primary); box-shadow: none; white-space: nowrap; }
//
//       /* ============ FOOTER ============ */
//       .footer { margin-top: var(--sp-8); background: var(--ck-text); color: #cbd5e1; }
//       .footer__grid { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: var(--sp-6); padding-block: var(--sp-7); }
//       .logo { font-size: 1.5rem; font-weight: 800; color: #fff; letter-spacing: -0.03em; }
//       .logo span { color: #a5b4fc; }
//       .footer__brand p { margin-top: var(--sp-3); max-width: 340px; color: #94a3b8; }
//       .footer nav { display: flex; flex-direction: column; gap: var(--sp-2); }
//       .footer nav h4 { color: #fff; font-size: 0.95rem; margin-bottom: var(--sp-2); }
//       .footer nav a { color: #94a3b8; width: fit-content; transition: color 0.2s, transform 0.2s; }
//       .footer nav a:hover { color: #fff; transform: translateX(3px); }
//       .footer__bottom { border-top: 1px solid rgba(255, 255, 255, 0.1); padding-block: var(--sp-4); color: #94a3b8; }
//
//       /* ============ RESPONSIVE ============ */
//       @media (max-width: 980px) {
//         .highlights { grid-template-columns: repeat(2, 1fr); }
//       }
//       @media (max-width: 860px) {
//         .header__inner { flex-wrap: wrap; height: auto; padding-block: var(--sp-3); gap: var(--sp-3); }
//         .brand { order: 1; }
//         .admin-btn { order: 2; margin-left: auto; }
//         .burger { display: block; order: 3; }
//         .search { order: 4; flex: 1 1 100%; max-width: none; }
//         .nav { display: none; }
//
//         .mobile { display: grid; grid-template-rows: 0fr; border-top: 1px solid transparent; transition: grid-template-rows 0.35s var(--ck-ease); }
//         .mobile.open { grid-template-rows: 1fr; border-color: var(--ck-border); }
//         .mobile__inner { overflow: hidden; display: flex; flex-direction: column; }
//         .mobile a { padding: 14px 0; font-weight: 600; border-bottom: 1px solid var(--ck-border); }
//
//         .hero__inner { grid-template-columns: 1fr; padding-block: var(--sp-7); }
//         .hero__art { min-height: 300px; }
//         .cta__box { flex-direction: column; align-items: flex-start; padding: var(--sp-6) var(--sp-5); }
//       }
//       @media (max-width: 700px) {
//         .footer__grid { grid-template-columns: 1fr 1fr; }
//         .footer__brand { grid-column: 1 / -1; }
//       }
//       @media (max-width: 600px) {
//         .container { padding-inline: var(--sp-4); }
//         .dialog { padding: var(--sp-5); }
//         .toasts { left: var(--sp-4); }
//       }
//       @media (max-width: 520px) {
//         .highlights { grid-template-columns: 1fr; }
//         .hero__cta .btn { flex: 1; }
//         .hero__stats { gap: var(--sp-5); }
//         .admin-btn span { display: none; }
//         .admin-btn { padding: 0 12px; }
//         .dialog__actions .btn { flex: 1; }
//       }
//
//       /* ============ REDUCED MOTION ============ */
//       @media (prefers-reduced-motion: reduce) {
//         html { scroll-behavior: auto; }
//         *, *::before, *::after {
//           animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important;
//         }
//         .reveal { opacity: 1; }
//       }
//     `,
//   ],
// })
// export class AppComponent {
//   private readonly api = inject(ProductService);
//   private readonly fb = inject(FormBuilder);
//
//   readonly year = new Date().getFullYear();
//   readonly image = PRODUCT_IMAGE;
//   readonly skeletons = [1, 2, 3, 4];
//
//   // Static marketing copy only. Product data always comes from the backend.
//   readonly highlights = [
//     { icon: '🚚', title: 'Fast delivery', text: 'Quick, reliable shipping to your doorstep.' },
//     { icon: '🛡️', title: 'Secure checkout', text: 'Your data and payments stay protected.' },
//     { icon: '↩️', title: 'Easy returns', text: 'Changed your mind? Returns are hassle-free.' },
//     { icon: '💬', title: 'Friendly support', text: 'Real people ready to help, every day.' },
//   ];
//
//   /* ---- UI state ---- */
//   readonly scrolled = signal(false);
//   readonly menuOpen = signal(false);
//   readonly activeLink = signal<'home' | 'products'>('home');
//   readonly adminMode = signal(false);
//
//   /* ---- Data state ---- */
//   readonly products = signal<Product[]>([]);
//   readonly loading = signal(true);
//   readonly loadError = signal('');
//
//   /* ---- Search (debounced) ---- */
//   readonly searchText = signal(''); // what the user typed
//   readonly query = signal(''); // debounced value used for filtering
//   private readonly search$ = new Subject<string>();
//
//   readonly filtered = computed(() => {
//     const q = this.query().trim().toLowerCase();
//     if (!q) return this.products();
//     return this.products().filter(
//       (p) => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
//     );
//   });
//
//   /* ---- Details modal ---- */
//   readonly detailsOpen = signal(false);
//   readonly details = signal<Product | null>(null);
//   readonly detailsLoading = signal(false);
//   readonly detailsError = signal('');
//
//   /* ---- Add / edit form ---- */
//   readonly formOpen = signal(false);
//   readonly editing = signal<Product | null>(null);
//   readonly saving = signal(false);
//   readonly formError = signal('');
//   readonly form = this.fb.group({
//     name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(255)]),
//     description: this.fb.nonNullable.control('', [Validators.maxLength(255)]),
//     price: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
//   });
//
//   /* ---- Delete ---- */
//   readonly deleteTarget = signal<Product | null>(null);
//   readonly deleting = signal(false);
//
//   /* ---- Toasts ---- */
//   readonly toasts = signal<Toast[]>([]);
//   private toastId = 0;
//
//   private readonly currency = new Intl.NumberFormat('en-IN', {
//     style: 'currency',
//     currency: 'INR',
//     maximumFractionDigits: 2,
//   });
//
//   constructor() {
//     this.search$
//       .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
//       .subscribe((q) => this.query.set(q));
//     this.load();
//   }
//
//   /* =============== Data =============== */
//   load(showLoader = true): void {
//     if (showLoader) this.loading.set(true);
//     this.loadError.set('');
//     this.api.getAll().subscribe({
//       next: (list) => {
//         this.products.set(list);
//         this.loading.set(false);
//       },
//       error: (err) => {
//         this.loadError.set(toMessage(err, 'Something went wrong while loading products.'));
//         this.loading.set(false);
//       },
//     });
//   }
//
//   money(value: number): string {
//     return this.currency.format(Number(value) || 0);
//   }
//
//   /* =============== Header / search =============== */
//   @HostListener('window:scroll')
//   onScroll(): void {
//     this.scrolled.set(window.scrollY > 8);
//   }
//
//   @HostListener('document:keydown.escape')
//   onEscape(): void {
//     if (this.deleteTarget() && !this.deleting()) this.cancelDelete();
//     else if (this.formOpen() && !this.saving()) this.closeForm();
//     else if (this.detailsOpen()) this.closeDetails();
//   }
//
//   toggleMenu(): void {
//     this.menuOpen.update((v) => !v);
//   }
//   closeMenu(): void {
//     this.menuOpen.set(false);
//   }
//
//   toggleAdmin(): void {
//     this.adminMode.update((v) => !v);
//     this.toast('success', this.adminMode() ? 'Admin mode enabled' : 'Admin mode disabled');
//   }
//
//   onSearchInput(event: Event): void {
//     const value = (event.target as HTMLInputElement).value;
//     this.searchText.set(value);
//     this.search$.next(value);
//   }
//
//   onSearchSubmit(event: Event): void {
//     event.preventDefault();
//     this.query.set(this.searchText()); // apply immediately on submit
//     this.activeLink.set('products');
//     this.closeMenu();
//     document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
//   }
//
//   clearSearch(): void {
//     this.searchText.set('');
//     this.query.set('');
//     this.search$.next('');
//   }
//
//   /* =============== Details =============== */
//   openDetails(p: Product): void {
//     this.detailsOpen.set(true);
//     this.details.set(null);
//     this.detailsError.set('');
//     this.detailsLoading.set(true);
//     this.api.getById(p.id).subscribe({
//       next: (full) => {
//         this.details.set(full);
//         this.detailsLoading.set(false);
//       },
//       error: (err) => {
//         this.detailsError.set(toMessage(err, 'Could not load this product.'));
//         this.detailsLoading.set(false);
//       },
//     });
//   }
//
//   closeDetails(): void {
//     this.detailsOpen.set(false);
//   }
//
//   editFromDetails(p: any): void {
//     this.closeDetails();
//     this.openForm(p);
//   }
//
//   /* =============== Add / Edit =============== */
//   openForm(p?: Product): void {
//     this.editing.set(p ?? null);
//     this.formError.set('');
//     this.form.reset({
//       name: p?.name ?? '',
//       description: p?.description ?? '',
//       price: p?.price ?? null,
//     });
//     this.formOpen.set(true);
//   }
//
//   closeForm(): void {
//     if (this.saving()) return;
//     this.formOpen.set(false);
//   }
//
//   fieldError(field: 'name' | 'description' | 'price'): string {
//     const c = this.form.controls[field];
//     if (!c.errors || !(c.touched || c.dirty)) return '';
//     if (c.errors['required']) return field === 'price' ? 'Price is required.' : 'Name is required.';
//     if (c.errors['maxlength']) return 'Maximum 255 characters allowed.';
//     if (c.errors['min']) return 'Price cannot be negative.';
//     return 'Invalid value.';
//   }
//
//   save(): void {
//     if (this.saving()) return; // prevent duplicate submissions
//     if (this.form.invalid) {
//       this.form.markAllAsTouched();
//       return;
//     }
//     const raw = this.form.getRawValue();
//     const payload: ProductPayload = {
//       name: raw.name.trim(),
//       description: raw.description.trim(),
//       price: Number(raw.price),
//     };
//     const current = this.editing();
//
//     this.saving.set(true);
//     this.formError.set('');
//     const request = current ? this.api.update(current.id, payload) : this.api.create(payload);
//
//     request.subscribe({
//       next: () => {
//         this.saving.set(false);
//         this.formOpen.set(false);
//         this.toast('success', current ? 'Product updated successfully' : 'Product added successfully');
//         this.load(false); // refresh listing
//       },
//       error: (err) => {
//         this.saving.set(false);
//         this.formError.set(toMessage(err, 'Could not save the product. Please try again.'));
//       },
//     });
//   }
//
//   /* =============== Delete =============== */
//   cancelDelete(): void {
//     if (this.deleting()) return;
//     this.deleteTarget.set(null);
//   }
//
//   confirmDelete(): void {
//     const target = this.deleteTarget();
//     if (!target || this.deleting()) return;
//     this.deleting.set(true);
//     this.api.delete(target.id).subscribe({
//       next: () => {
//         this.deleting.set(false);
//         this.deleteTarget.set(null);
//         this.toast('success', 'Product deleted');
//         this.load(false);
//       },
//       error: (err) => {
//         this.deleting.set(false);
//         this.deleteTarget.set(null);
//         this.toast('error', toMessage(err, 'Could not delete the product.'));
//       },
//     });
//   }
//
//   /* =============== Toasts =============== */
//   private toast(type: Toast['type'], text: string): void {
//     const id = ++this.toastId;
//     this.toasts.update((list) => [...list, { id, type, text }]);
//     setTimeout(() => this.toasts.update((list) => list.filter((t) => t.id !== id)), 4000);
//   }
// }









































import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  HostListener,
  Injectable,
  Input,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, Subject, debounceTime, distinctUntilChanged, map } from 'rxjs';

/* =====================================================================
   CONFIG – change only this line if your backend runs elsewhere
   ===================================================================== */
const API_URL = 'http://localhost:8080/api/products';

/* =====================================================================
   MODELS (match the `products` table)
   ===================================================================== */
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
}
export type ProductPayload = Omit<Product, 'id'>;

interface Toast {
  id: number;
  type: 'success' | 'error';
  text: string;
}

type Route = { name: 'home' } | { name: 'product'; id: number };
type Theme = 'light' | 'dark';
type SortKey = 'default' | 'price-asc' | 'price-desc' | 'name';
type ThemeDoc = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

/* One shared image for every product (inline SVG, no external file needed) */
const PRODUCT_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#6366f1"/><stop offset="0.55" stop-color="#a78bfa"/><stop offset="1" stop-color="#fbbf24"/></linearGradient></defs>' +
    '<rect width="400" height="300" fill="url(#g)"/>' +
    '<circle cx="60" cy="50" r="90" fill="#ffffff" fill-opacity="0.10"/>' +
    '<circle cx="360" cy="270" r="120" fill="#ffffff" fill-opacity="0.12"/>' +
    '<g fill="none" stroke="#ffffff" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M140 120h120l20 110H120z" fill="#ffffff" fill-opacity="0.22"/>' +
    '<path d="M165 120v-15a35 35 0 0 1 70 0v15"/></g>' +
    '<circle cx="170" cy="165" r="7" fill="#ffffff"/><circle cx="230" cy="165" r="7" fill="#ffffff"/>' +
    '</svg>'
  );

/* =====================================================================
   SERVICE – all HTTP calls live here
   ===================================================================== */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<Product[]> {
    return this.http.get<Product[] | { content: Product[] }>(API_URL).pipe(
      map((res) => (Array.isArray(res) ? res : res?.content ?? []))
    );
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${API_URL}/${id}`);
  }

  create(payload: ProductPayload): Observable<Product> {
    return this.http.post<Product>(API_URL, payload);
  }

  update(id: number, payload: ProductPayload): Observable<Product> {
    return this.http.put<Product>(`${API_URL}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${id}`);
  }
}

/* Turns any HTTP failure into a friendly message (never shows stack traces) */
function toMessage(err: unknown, fallback: string): string {
  if (!(err instanceof HttpErrorResponse)) return fallback;
  if (err.status === 0) {
    return 'Cannot reach the server. Check your connection and that the backend is running.';
  }
  const body = err.error;
  if (typeof body === 'string' && body.length > 0 && body.length < 200 && !body.includes('<')) return body;
  if (body && typeof body === 'object') {
    if (typeof body.message === 'string' && body.message) return body.message;
    if (Array.isArray(body.errors)) {
      const parts = body.errors
        .map((e: unknown) =>
          typeof e === 'string'
            ? e
            : (e as { defaultMessage?: string; message?: string })?.defaultMessage ??
            (e as { message?: string })?.message
        )
        .filter(Boolean);
      if (parts.length) return parts.join(', ');
    }
    if (body.errors && typeof body.errors === 'object') {
      const parts = Object.values(body.errors).filter((v) => typeof v === 'string');
      if (parts.length) return parts.join(', ');
    }
  }
  if (err.status === 404) return 'This product was not found. It may have been deleted.';
  if (err.status === 400) return 'Please check the product details and try again.';
  if (err.status >= 500) return 'The server had a problem. Please try again in a moment.';
  return fallback;
}

/* =====================================================================
   DIRECTIVES
   ===================================================================== */

/* Scroll-reveal: fades/slides an element in when it enters the viewport */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnInit, OnDestroy {
  @Input('appReveal') variant = '';
  @Input() revealDelay = 0;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private io?: IntersectionObserver;

  ngOnInit(): void {
    const node = this.el.nativeElement;
    node.classList.add('sr', 'sr--' + (this.variant || 'up'));
    node.style.setProperty('--d', this.revealDelay + 'ms');
    if (typeof IntersectionObserver === 'undefined') {
      node.classList.add('in-view');
      return;
    }
    this.io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            node.classList.add('in-view');
            this.io?.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    this.io.observe(node);
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
  }
}

/* Hover tilt + mouse-following spotlight (sets CSS variables only) */
@Directive({
  selector: '[appTilt]',
  standalone: true,
  host: { '(pointermove)': 'move($event)', '(pointerleave)': 'leave()' },
})
export class TiltDirective {
  @Input() tiltMax = 7;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly enabled =
    typeof matchMedia !== 'undefined' &&
    matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;

  move(e: PointerEvent): void {
    if (!this.enabled) return;
    const n = this.el.nativeElement;
    const r = n.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    n.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    n.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    n.style.setProperty('--rx', ((0.5 - py) * this.tiltMax * 2).toFixed(2) + 'deg');
    n.style.setProperty('--ry', ((px - 0.5) * this.tiltMax * 2).toFixed(2) + 'deg');
  }

  leave(): void {
    const n = this.el.nativeElement;
    n.style.removeProperty('--rx');
    n.style.removeProperty('--ry');
  }
}

/* =====================================================================
   APP COMPONENT
   ===================================================================== */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, NgTemplateOutlet, RevealDirective, TiltDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <!-- Reusable product card (home grid + related products) -->
    <ng-template #cardTpl let-p let-i="i">
      <div class="cell" appReveal [revealDelay]="(i % 4) * 80">
        <article class="pcard" appTilt>
          <div class="glow" aria-hidden="true"></div>
          <div class="pcard__imgwrap">
            <img class="pcard__img" [src]="image" [alt]="p.name" loading="lazy" width="400" height="300" />
            <span class="pcard__chip">ID {{ p.id }}</span>
            <span class="pcard__view">View details →</span>
          </div>
          <div class="pcard__body">
            <h3 class="pcard__name">
              <a class="pcard__link" [href]="'#/product/' + p.id" [attr.aria-label]="'View ' + p.name">{{ p.name }}</a>
            </h3>
            <p class="pcard__desc">{{ p.description }}</p>
            <div class="pcard__foot">
              <span class="pcard__price">{{ money(p.price) }}</span>
              <span class="pcard__arrow" aria-hidden="true">→</span>
            </div>
            @if (adminMode()) {
              <div class="pcard__admin">
                <button type="button" class="chip-btn" (click)="openForm(p)" [attr.aria-label]="'Edit ' + p.name">✏️ Edit</button>
                <button type="button" class="chip-btn danger" (click)="deleteTarget.set(p)" [attr.aria-label]="'Delete ' + p.name">🗑️ Delete</button>
              </div>
            }
          </div>
        </article>
      </div>
    </ng-template>

    <a class="skip-link" href="#main">Skip to content</a>
    <div class="progress" aria-hidden="true" [style.transform]="'scaleX(' + progress() + ')'"></div>

    <!-- ================= HEADER ================= -->
    <header class="header" [class.scrolled]="scrolled()">
      <div class="container header__inner">
        <a href="#/" class="brand" aria-label="CurdKart home" (click)="goTo($event, 'home')">
          <span class="brand__logo" aria-hidden="true">C</span>
          <span class="brand__name">Curd<span>Kart</span></span>
        </a>

        <form class="search" role="search" (submit)="onSearchSubmit($event)">
          <label for="header-search" class="visually-hidden">Search products</label>
          <svg class="search__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
              d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" />
          </svg>
          <input id="header-search" type="search" placeholder="Search products…" autocomplete="off"
            [value]="searchText()" (input)="onSearchInput($event)" />
          <button type="submit" class="search__btn">Search</button>
        </form>

        <nav class="nav" aria-label="Main navigation">
          <a href="#/" [class.active]="activeLink() === 'home'" (click)="goTo($event, 'home')">Home</a>
          <a href="#/" [class.active]="activeLink() === 'products'" (click)="goTo($event, 'products')">Products</a>
        </nav>

        <div class="tools">
          <button type="button" class="theme-btn" [class.is-dark]="theme() === 'dark'" (click)="toggleTheme($event)"
            [attr.aria-label]="theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
            [attr.aria-pressed]="theme() === 'dark'" title="Toggle theme">
            <svg class="sun" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </g>
            </svg>
            <svg class="moon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"
                d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
          </button>

          <button type="button" class="admin-btn" [class.on]="adminMode()" (click)="toggleAdmin()"
            [attr.aria-pressed]="adminMode()" title="Toggle admin mode">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                d="M12 3l8 3v6c0 4.5-3.2 8.3-8 9-4.8-.7-8-4.5-8-9V6z" />
            </svg>
            <span>{{ adminMode() ? 'Admin on' : 'Admin' }}</span>
          </button>

          <button class="burger" type="button" (click)="toggleMenu()"
            [attr.aria-expanded]="menuOpen()" aria-controls="mobile-menu" aria-label="Toggle menu">
            <span [class.open]="menuOpen()"></span>
          </button>
        </div>
      </div>

      <div id="mobile-menu" class="mobile" [class.open]="menuOpen()">
        <div class="container mobile__inner">
          <a href="#/" (click)="goTo($event, 'home')">Home</a>
          <a href="#/" (click)="goTo($event, 'products')">Products</a>
        </div>
      </div>
    </header>

    <main id="main">
      @if (isProduct()) {
        <!-- ================= PRODUCT PAGE ================= -->
        <section class="container pdp">
          <nav class="crumbs" aria-label="Breadcrumb">
            <a href="#/" (click)="goTo($event, 'home')">Home</a>
            <span aria-hidden="true">/</span>
            <a href="#/" (click)="goTo($event, 'products')">Products</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{{ product()?.name || 'Product' }}</span>
          </nav>

          @if (productLoading()) {
            <div class="pdp__grid" aria-busy="true" aria-label="Loading product">
              <div class="skeleton pdp__sk-img"></div>
              <div>
                <div class="skeleton sk-line" style="width: 30%"></div>
                <div class="skeleton sk-line" style="height: 38px; width: 80%"></div>
                <div class="skeleton sk-line" style="height: 30px; width: 35%"></div>
                <div class="skeleton sk-line"></div>
                <div class="skeleton sk-line"></div>
                <div class="skeleton sk-line short"></div>
              </div>
            </div>
          } @else if (productError()) {
            <div class="state state--error" role="alert">
              <div class="state__icon">⚠️</div>
              <h3>We couldn't open this product</h3>
              <p>{{ productError() }}</p>
              <a class="btn btn-primary" href="#/" (click)="goTo($event, 'products')">Back to Products</a>
            </div>
          } @else {
            @if (product(); as p) {
              <div class="pdp__grid">
                <div appReveal="left">
                  <div class="pdp__media" appTilt [tiltMax]="0">
                    <img [src]="image" [alt]="p.name" width="400" height="300" />
                    <span class="pdp__zoom" aria-hidden="true">Hover to zoom</span>
                  </div>
                </div>

                <div class="pdp__info" appReveal="right">
                  <span class="pill">Product ID {{ p.id }}</span>
                  <h1>{{ p.name }}</h1>
                  <div class="pdp__price">{{ money(p.price) }}</div>
                  <p class="pdp__desc">{{ p.description || 'No description available for this product.' }}</p>

                  <ul class="pdp__perks">
                    @for (perk of perks; track perk) {
                      <li><span aria-hidden="true">✓</span> {{ perk }}</li>
                    }
                  </ul>

                  <div class="pdp__actions">
                    <a class="btn btn-primary" href="#/" (click)="goTo($event, 'products')">← Back to Products</a>
                    <button type="button" class="btn btn-outline" (click)="copyLink()">Copy link</button>
                  </div>

                  @if (adminMode()) {
                    <div class="pdp__admin">
                      <strong>Admin</strong>
                      <button type="button" class="chip-btn" (click)="openForm(p)">✏️ Edit</button>
                      <button type="button" class="chip-btn danger" (click)="deleteTarget.set(p)">🗑️ Delete</button>
                    </div>
                  }
                </div>
              </div>
            }
          }
        </section>

        @if (related().length) {
          <section class="container related">
            <div class="section-head" appReveal>
              <div>
                <h2>You may also like</h2>
                <p>More from our catalogue</p>
              </div>
            </div>
            <div class="grid">
              @for (r of related(); track r.id; let i = $index) {
                <ng-container *ngTemplateOutlet="cardTpl; context: { $implicit: r, i: i }"></ng-container>
              }
            </div>
          </section>
        }
      } @else {
        <!-- ================= HERO ================= -->
        <section class="hero" id="home">
          <div class="orb orb--a" aria-hidden="true"></div>
          <div class="orb orb--b" aria-hidden="true"></div>
          <div class="container hero__inner">
            <div class="hero__copy">
              <span class="pill pill--live reveal" style="--i: 0">New season · Fresh arrivals</span>
              <h1 class="reveal" style="--i: 1">Shop smarter with <span class="grad">CurdKart</span></h1>
              <p class="reveal" style="--i: 2">
                Discover quality products at honest prices. Browse, search and find exactly
                what you need, with a smooth experience on every device.
              </p>
              <div class="hero__cta reveal" style="--i: 3">
                <a href="#/" class="btn btn-primary" (click)="goTo($event, 'products')">Shop Now</a>
                <a href="#/" class="btn btn-outline" (click)="goTo($event, 'why')">Why CurdKart</a>
              </div>
              <ul class="hero__stats reveal" style="--i: 4">
                <li><strong>100%</strong><span>Secure</span></li>
                <li><strong>24/7</strong><span>Support</span></li>
                <li><strong>Fast</strong><span>Delivery</span></li>
              </ul>
            </div>

            <div class="hero__art reveal" style="--i: 2" aria-hidden="true">
              <div class="hero__parallax" [style.transform]="'translate3d(0,' + parallax() + 'px,0)'">
                <div class="blob"></div>
                <div class="mock mock--main">
                  <div class="mock__img"></div>
                  <div class="mock__line w70"></div>
                  <div class="mock__line w40"></div>
                  <div class="mock__btn"></div>
                </div>
                <div class="mock mock--float f1"><span>⭐ 4.8</span><small>Top rated</small></div>
                <div class="mock mock--float f2"><span>🎁 Offers</span><small>Every week</small></div>
              </div>
            </div>
          </div>
        </section>

        <!-- ================= MARQUEE ================= -->
        <div class="marquee" aria-hidden="true">
          <div class="marquee__track">
            @for (n of twice; track n) {
              @for (m of marquee; track m) {
                <span>✦ {{ m }}</span>
              }
            }
          </div>
        </div>

        <!-- ================= HIGHLIGHTS ================= -->
        <section class="container highlights" id="why" aria-label="Why shop with us">
          @for (h of highlights; track h.title; let i = $index) {
            <div class="cell" appReveal [revealDelay]="i * 90">
              <article class="highlight" appTilt [tiltMax]="5">
                <div class="glow" aria-hidden="true"></div>
                <span class="highlight__icon" aria-hidden="true">{{ h.icon }}</span>
                <h3>{{ h.title }}</h3>
                <p>{{ h.text }}</p>
              </article>
            </div>
          }
        </section>

        <!-- ================= PRODUCTS ================= -->
        <section class="container products" id="products">
          <div class="section-head" appReveal>
            <div>
              <h2>Our products</h2>
              <p>
                @if (query()) {
                  {{ filtered().length }} result(s) for “{{ query() }}”
                } @else {
                  {{ products().length }} fresh picks from our catalogue
                }
              </p>
            </div>
            <div class="section-tools">
              <label class="sort">
                <span class="visually-hidden">Sort products</span>
                <select (change)="onSort($event)" aria-label="Sort products">
                  <option value="default" [selected]="sort() === 'default'">Sort: Featured</option>
                  <option value="price-asc" [selected]="sort() === 'price-asc'">Price: Low to High</option>
                  <option value="price-desc" [selected]="sort() === 'price-desc'">Price: High to Low</option>
                  <option value="name" [selected]="sort() === 'name'">Name: A to Z</option>
                </select>
              </label>
              @if (adminMode()) {
                <button type="button" class="btn btn-primary" (click)="openForm()">+ Add Product</button>
              }
            </div>
          </div>

          @if (adminMode()) {
            <div class="admin-banner" role="status">
              <strong>Admin mode.</strong> You can add, edit and delete products. Changes are saved to the database.
            </div>
          }

          @if (loading()) {
            <div class="grid" aria-busy="true" aria-label="Loading products">
              @for (n of skeletons; track n) {
                <article class="pcard">
                  <div class="pcard__imgwrap skeleton"></div>
                  <div class="pcard__body">
                    <div class="skeleton sk-line"></div>
                    <div class="skeleton sk-line short"></div>
                    <div class="skeleton sk-btn"></div>
                  </div>
                </article>
              }
            </div>
          } @else if (loadError()) {
            <div class="state state--error" role="alert">
              <div class="state__icon">⚠️</div>
              <h3>We couldn't load the products</h3>
              <p>{{ loadError() }}</p>
              <button type="button" class="btn btn-primary" (click)="load()">Try again</button>
            </div>
          } @else if (products().length === 0) {
            <div class="state">
              <div class="state__icon">🛍️</div>
              <h3>No products yet</h3>
              <p>The catalogue is empty right now.</p>
              @if (adminMode()) {
                <button type="button" class="btn btn-primary" (click)="openForm()">+ Add the first product</button>
              }
            </div>
          } @else if (filtered().length === 0) {
            <div class="state">
              <div class="state__icon">🔍</div>
              <h3>No products found</h3>
              <p>Nothing matches “{{ query() }}”. Try a different word.</p>
              <button type="button" class="btn btn-outline" (click)="clearSearch()">Clear search</button>
            </div>
          } @else {
            <div class="grid">
              @for (p of filtered(); track p.id; let i = $index) {
                <ng-container *ngTemplateOutlet="cardTpl; context: { $implicit: p, i: i }"></ng-container>
              }
            </div>
          }
        </section>

        <!-- ================= CTA ================= -->
        <section class="container cta" appReveal="zoom">
          <div class="cta__box">
            <div>
              <h2>Ready to find your next favourite?</h2>
              <p>Explore the full collection and use search to jump straight to what you need.</p>
            </div>
            <a href="#/" class="btn btn-primary" (click)="goTo($event, 'products')">View all products</a>
          </div>
        </section>
      }
    </main>

    <!-- ================= FOOTER ================= -->
    <footer class="footer">
      <div class="container footer__grid">
        <div class="footer__brand">
          <a href="#/" class="logo" (click)="goTo($event, 'home')">Curd<span>Kart</span></a>
          <p>Quality products, honest prices and a shopping experience that feels effortless.</p>
        </div>
        <nav aria-label="Shop">
          <h4>Shop</h4>
          <a href="#/" (click)="goTo($event, 'home')">Home</a>
          <a href="#/" (click)="goTo($event, 'products')">All products</a>
        </nav>
        <nav aria-label="Support">
          <h4>Support</h4>
          <a href="mailto:support@curdkart.example">Contact us</a>
          <a href="#/" (click)="goTo($event, 'home')">Shipping &amp; returns</a>
          <a href="#/" (click)="goTo($event, 'home')">Privacy policy</a>
        </nav>
      </div>
      <div class="footer__bottom">
        <div class="container"><small>© {{ year }} CurdKart. All rights reserved.</small></div>
      </div>
    </footer>

    <!-- ================= BACK TO TOP ================= -->
    <button type="button" class="to-top" [class.show]="showTop()" (click)="scrollTop()" aria-label="Back to top">↑</button>

    <!-- ================= ADD / EDIT MODAL ================= -->
    @if (formOpen()) {
      <div class="overlay" (click)="closeForm()">
        <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="form-title" (click)="$event.stopPropagation()">
          <button type="button" class="dialog__close" (click)="closeForm()" aria-label="Close">✕</button>
          <h2 id="form-title">{{ editing() ? 'Edit product' : 'Add product' }}</h2>
          <p class="muted">Fields marked <span class="req">*</span> are required.</p>

          @if (formError()) {
            <div class="form-error" role="alert">{{ formError() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="save()" novalidate>
            <div class="field">
              <label for="f-name">Name <span class="req">*</span></label>
              <input id="f-name" type="text" formControlName="name" maxlength="255" autocomplete="off"
                [class.invalid]="fieldError('name')" />
              @if (fieldError('name'); as e) { <small class="err">{{ e }}</small> }
            </div>

            <div class="field">
              <label for="f-desc">Description</label>
              <textarea id="f-desc" rows="3" formControlName="description" maxlength="255"
                [class.invalid]="fieldError('description')"></textarea>
              @if (fieldError('description'); as e) { <small class="err">{{ e }}</small> }
            </div>

            <div class="field">
              <label for="f-price">Price (₹) <span class="req">*</span></label>
              <input id="f-price" type="number" inputmode="decimal" step="0.01" min="0" formControlName="price"
                [class.invalid]="fieldError('price')" />
              @if (fieldError('price'); as e) { <small class="err">{{ e }}</small> }
            </div>

            <div class="dialog__actions">
              <button type="button" class="btn btn-outline" (click)="closeForm()" [disabled]="saving()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                @if (saving()) { <span class="spinner"></span> Saving… } @else { {{ editing() ? 'Save changes' : 'Add product' }} }
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- ================= DELETE CONFIRMATION ================= -->
    @if (deleteTarget(); as t) {
      <div class="overlay" (click)="cancelDelete()">
        <div class="dialog dialog--sm" role="alertdialog" aria-modal="true" aria-labelledby="del-title"
          (click)="$event.stopPropagation()">
          <h2 id="del-title">Delete this product?</h2>
          <p>“{{ t.name }}” will be permanently removed. This cannot be undone.</p>
          <div class="dialog__actions">
            <button type="button" class="btn btn-outline" (click)="cancelDelete()" [disabled]="deleting()">Cancel</button>
            <button type="button" class="btn btn-danger" (click)="confirmDelete()" [disabled]="deleting()">
              @if (deleting()) { <span class="spinner"></span> Deleting… } @else { Delete }
            </button>
          </div>
        </div>
      </div>
    }

    <!-- ================= TOASTS ================= -->
    <div class="toasts" aria-live="polite">
      @for (t of toasts(); track t.id) {
        <div class="toast" [class.toast--error]="t.type === 'error'" role="status">
          <span>{{ t.type === 'success' ? '✓' : '!' }}</span> {{ t.text }}
        </div>
      }
    </div>
  `,
  styles: [
    `
      /* ============ DESIGN TOKENS (light) ============ */
      :root {
        color-scheme: light;
        --ck-primary: #4f46e5;
        --ck-primary-600: #4338ca;
        --ck-primary-50: #eef2ff;
        --ck-btn: #4f46e5;
        --ck-btn-hover: #4338ca;
        --ck-accent: #fef3c7;
        --ck-bg: #ffffff;
        --ck-surface: #f8fafc;
        --ck-card: #ffffff;
        --ck-border: #e2e8f0;
        --ck-text: #0f172a;
        --ck-text-muted: #64748b;
        --ck-header-bg: rgba(255, 255, 255, 0.8);
        --ck-footer-bg: #0f172a;
        --ck-success: #16a34a;
        --ck-danger: #dc2626;
        --ck-danger-50: #fef2f2;
        --ck-danger-border: #fecaca;
        --ck-sk-1: #eef2f6;
        --ck-sk-2: #f8fafc;

        --ck-radius-sm: 8px;
        --ck-radius: 16px;
        --ck-radius-lg: 24px;
        --ck-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.06);
        --ck-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
        --ck-shadow-lg: 0 22px 50px rgba(79, 70, 229, 0.22);

        --sp-1: 4px;
        --sp-2: 8px;
        --sp-3: 12px;
        --sp-4: 16px;
        --sp-5: 24px;
        --sp-6: 32px;
        --sp-7: 48px;
        --sp-8: 72px;

        --ck-font: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        --ck-header-h: 68px;
        --ck-ease: cubic-bezier(0.22, 1, 0.36, 1);
      }

      /* ============ DESIGN TOKENS (dark) ============ */
      :root[data-theme='dark'] {
        color-scheme: dark;
        --ck-primary: #a5b4fc;
        --ck-primary-600: #c7d2fe;
        --ck-primary-50: rgba(129, 140, 248, 0.16);
        --ck-btn: #6366f1;
        --ck-btn-hover: #7c83f5;
        --ck-accent: rgba(251, 191, 36, 0.12);
        --ck-bg: #0a0f1f;
        --ck-surface: #10172d;
        --ck-card: #131b35;
        --ck-border: #232d52;
        --ck-text: #e8ecff;
        --ck-text-muted: #98a4cc;
        --ck-header-bg: rgba(10, 15, 31, 0.78);
        --ck-footer-bg: #060913;
        --ck-danger-50: rgba(220, 38, 38, 0.14);
        --ck-danger-border: rgba(248, 113, 113, 0.4);
        --ck-sk-1: #18213f;
        --ck-sk-2: #222d55;
        --ck-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
        --ck-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
        --ck-shadow-lg: 0 22px 50px rgba(99, 102, 241, 0.3);
      }

      /* ============ GLOBAL RESET ============ */
      *, *::before, *::after { box-sizing: border-box; }
      html { scroll-behavior: smooth; scroll-padding-top: 90px; -webkit-text-size-adjust: 100%; }
      body {
        margin: 0; font-family: var(--ck-font); color: var(--ck-text); background: var(--ck-bg);
        line-height: 1.55; overflow-x: hidden; -webkit-font-smoothing: antialiased;
        transition: background-color 0.4s, color 0.4s;
      }
      img { max-width: 100%; display: block; }
      a { color: inherit; text-decoration: none; }
      h1, h2, h3, h4 { line-height: 1.2; margin: 0 0 var(--sp-3); letter-spacing: -0.02em; }
      p { margin: 0 0 var(--sp-4); }
      :focus-visible { outline: 3px solid var(--ck-primary); outline-offset: 2px; border-radius: 4px; }
      ::selection { background: var(--ck-btn); color: #fff; }

      app-root { display: flex; flex-direction: column; min-height: 100vh; }
      app-root main { flex: 1; }

      /* circular theme-switch animation (View Transitions API) */
      ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
      ::view-transition-old(root) { z-index: 1; }
      ::view-transition-new(root) { z-index: 9999; }

      .container { width: 100%; max-width: 1200px; margin-inline: auto; padding-inline: var(--sp-5); }
      .visually-hidden { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
      .skip-link { position: absolute; left: -999px; top: 8px; z-index: 500; background: var(--ck-btn); color: #fff; padding: 8px 16px; border-radius: 8px; }
      .skip-link:focus { left: 8px; }
      .muted { color: var(--ck-text-muted); }

      /* ============ SCROLL PROGRESS + TO-TOP ============ */
      .progress {
        position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 150; transform-origin: 0 50%; transform: scaleX(0);
        background: linear-gradient(90deg, var(--ck-btn), #a78bfa, #f59e0b);
      }
      .to-top {
        position: fixed; right: var(--sp-4); bottom: var(--sp-4); z-index: 120; width: 46px; height: 46px; border: 0; border-radius: 50%;
        background: var(--ck-btn); color: #fff; font-size: 1.2rem; cursor: pointer; box-shadow: var(--ck-shadow-lg);
        opacity: 0; transform: translateY(20px) scale(0.8); pointer-events: none;
        transition: opacity 0.3s, transform 0.4s var(--ck-ease), background 0.2s;
      }
      .to-top.show { opacity: 1; transform: none; pointer-events: auto; }
      .to-top:hover { background: var(--ck-btn-hover); transform: translateY(-3px); }

      /* ============ SCROLL REVEAL ============ */
      .sr { opacity: 0; transition: opacity 0.8s var(--ck-ease) var(--d, 0ms), transform 0.8s var(--ck-ease) var(--d, 0ms); will-change: opacity, transform; }
      .sr--up { transform: translateY(34px); }
      .sr--left { transform: translateX(-44px); }
      .sr--right { transform: translateX(44px); }
      .sr--zoom { transform: scale(0.92); }
      .sr.in-view { opacity: 1; transform: none; }

      @keyframes ck-fade-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
      .reveal { opacity: 0; animation: ck-fade-up 0.8s var(--ck-ease) forwards; animation-delay: calc(var(--i, 0) * 90ms); }

      @keyframes ck-shimmer { to { background-position: -200% 0; } }
      .skeleton {
        background: linear-gradient(90deg, var(--ck-sk-1) 25%, var(--ck-sk-2) 50%, var(--ck-sk-1) 75%);
        background-size: 200% 100%; animation: ck-shimmer 1.4s linear infinite; border-radius: var(--ck-radius-sm);
      }

      /* ============ BUTTONS ============ */
      .btn {
        display: inline-flex; align-items: center; justify-content: center; gap: var(--sp-2);
        min-height: 44px; padding: 0 var(--sp-5); font: inherit; font-weight: 600; cursor: pointer;
        border: 1px solid transparent; border-radius: 999px;
        transition: transform 0.2s var(--ck-ease), box-shadow 0.2s var(--ck-ease), background-color 0.2s, color 0.2s, border-color 0.2s;
      }
      .btn:hover { transform: translateY(-2px); }
      .btn:active { transform: translateY(0) scale(0.97); }
      .btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
      .btn-primary { background: var(--ck-btn); color: #fff; box-shadow: 0 6px 18px rgba(79, 70, 229, 0.32); }
      .btn-primary:hover:not(:disabled) { background: var(--ck-btn-hover); box-shadow: var(--ck-shadow-lg); }
      .btn-outline { background: var(--ck-card); color: var(--ck-primary); border-color: var(--ck-border); }
      .btn-outline:hover:not(:disabled) { border-color: var(--ck-primary); background: var(--ck-primary-50); }
      .btn-danger { background: var(--ck-danger); color: #fff; box-shadow: 0 6px 16px rgba(220, 38, 38, 0.25); }
      .btn-danger:hover:not(:disabled) { background: #b91c1c; }

      .chip-btn {
        display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; font: inherit; font-size: 0.85rem; font-weight: 600;
        color: var(--ck-text); background: var(--ck-card); border: 1px solid var(--ck-border); border-radius: 999px; cursor: pointer;
        transition: transform 0.2s var(--ck-ease), background 0.2s, border-color 0.2s;
      }
      .chip-btn:hover { transform: translateY(-2px); background: var(--ck-primary-50); border-color: var(--ck-primary); }
      .chip-btn.danger:hover { background: var(--ck-danger-50); border-color: var(--ck-danger); }

      .spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.4); border-top-color: #fff; animation: ck-spin 0.7s linear infinite; }
      @keyframes ck-spin { to { transform: rotate(360deg); } }

      /* ============ HEADER ============ */
      .header {
        position: sticky; top: 0; z-index: 100; background: var(--ck-header-bg);
        backdrop-filter: saturate(180%) blur(14px); -webkit-backdrop-filter: saturate(180%) blur(14px);
        border-bottom: 1px solid transparent; transition: box-shadow 0.3s var(--ck-ease), border-color 0.3s, background 0.4s;
      }
      .header.scrolled { border-color: var(--ck-border); box-shadow: var(--ck-shadow-sm); }
      .header__inner { display: flex; align-items: center; gap: var(--sp-4); height: var(--ck-header-h); }

      .brand { display: flex; align-items: center; gap: var(--sp-2); font-weight: 800; font-size: 1.35rem; letter-spacing: -0.03em; flex-shrink: 0; }
      .brand__logo {
        display: grid; place-items: center; width: 36px; height: 36px; border-radius: 10px; color: #fff; font-size: 1.1rem;
        background: linear-gradient(135deg, #4f46e5, #a78bfa); transition: transform 0.4s var(--ck-ease);
      }
      .brand:hover .brand__logo { transform: rotate(-10deg) scale(1.08); }
      .brand__name span { color: var(--ck-primary); }

      .search { position: relative; flex: 1; display: flex; align-items: center; max-width: 520px; margin-inline: auto; }
      .search__icon { position: absolute; left: 14px; color: var(--ck-text-muted); pointer-events: none; }
      .search input {
        width: 100%; height: 44px; padding: 0 96px 0 42px; font: inherit; color: var(--ck-text);
        border: 1px solid var(--ck-border); border-radius: 999px; background: var(--ck-surface);
        transition: border-color 0.2s, box-shadow 0.2s, background 0.3s;
      }
      .search input::placeholder { color: var(--ck-text-muted); }
      .search input:focus { outline: none; background: var(--ck-card); border-color: var(--ck-primary); box-shadow: 0 0 0 4px var(--ck-primary-50); }
      .search__btn {
        position: absolute; right: 4px; height: 36px; padding: 0 16px; border: 0; border-radius: 999px;
        background: var(--ck-btn); color: #fff; font: inherit; font-weight: 600; font-size: 0.9rem; cursor: pointer; transition: background 0.2s;
      }
      .search__btn:hover { background: var(--ck-btn-hover); }

      .nav { display: flex; gap: var(--sp-2); }
      .nav a { padding: 8px 14px; font-weight: 600; color: var(--ck-text-muted); border-radius: 999px; transition: color 0.2s, background 0.2s; }
      .nav a:hover { color: var(--ck-text); background: var(--ck-surface); }
      .nav a.active { color: var(--ck-primary); background: var(--ck-primary-50); }

      .tools { display: flex; align-items: center; gap: var(--sp-2); flex-shrink: 0; }

      .theme-btn {
        position: relative; width: 40px; height: 40px; border: 1px solid var(--ck-border); border-radius: 50%;
        background: var(--ck-card); color: var(--ck-text); cursor: pointer; overflow: hidden;
        transition: border-color 0.2s, transform 0.3s var(--ck-ease), background 0.3s;
      }
      .theme-btn:hover { border-color: var(--ck-primary); transform: rotate(18deg) scale(1.06); }
      .theme-btn svg { position: absolute; inset: 0; margin: auto; transition: transform 0.7s var(--ck-ease), opacity 0.4s; }
      .theme-btn .sun { color: #f59e0b; }
      .theme-btn .moon { color: #a5b4fc; opacity: 0; transform: rotate(90deg) scale(0.3); }
      .theme-btn.is-dark .sun { opacity: 0; transform: rotate(-90deg) scale(0.3); }
      .theme-btn.is-dark .moon { opacity: 1; transform: none; }

      .admin-btn {
        display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px; font: inherit; font-weight: 700; font-size: 0.9rem;
        color: var(--ck-text); background: var(--ck-card); cursor: pointer; border: 1px solid var(--ck-border); border-radius: 999px;
        transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.2s var(--ck-ease);
      }
      .admin-btn:hover { border-color: var(--ck-primary); color: var(--ck-primary); transform: translateY(-1px); }
      .admin-btn.on { background: var(--ck-btn); color: #fff; border-color: var(--ck-btn); }

      .burger { display: none; width: 44px; height: 44px; border: 0; background: transparent; cursor: pointer; position: relative; }
      .burger span, .burger span::before, .burger span::after {
        position: absolute; left: 11px; width: 22px; height: 2px; background: var(--ck-text); border-radius: 2px;
        transition: transform 0.3s var(--ck-ease), background 0.2s;
      }
      .burger span { top: 21px; }
      .burger span::before { content: ''; left: 0; top: -7px; }
      .burger span::after { content: ''; left: 0; top: 7px; }
      .burger span.open { background: transparent; }
      .burger span.open::before { transform: translateY(7px) rotate(45deg); }
      .burger span.open::after { transform: translateY(-7px) rotate(-45deg); }
      .mobile { display: none; }

      /* ============ HERO ============ */
      .hero {
        position: relative; overflow: hidden;
        background:
          radial-gradient(900px 420px at 85% -10%, var(--ck-primary-50), transparent 60%),
          radial-gradient(700px 360px at 0% 100%, var(--ck-accent), transparent 60%), var(--ck-bg);
      }
      .orb { position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.5; pointer-events: none; }
      .orb--a { width: 320px; height: 320px; left: -80px; top: 40px; background: #818cf8; animation: ck-drift 14s ease-in-out infinite alternate; }
      .orb--b { width: 280px; height: 280px; right: -60px; bottom: -40px; background: #fbbf24; opacity: 0.35; animation: ck-drift 18s ease-in-out infinite alternate-reverse; }
      @keyframes ck-drift { to { transform: translate(60px, -40px) scale(1.15); } }

      .hero__inner { position: relative; display: grid; grid-template-columns: 1.1fr 0.9fr; align-items: center; gap: var(--sp-7); padding-block: var(--sp-8); }
      .pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; margin-bottom: var(--sp-4); font-size: 0.85rem; font-weight: 600; color: var(--ck-primary); background: var(--ck-primary-50); border-radius: 999px; }
      .pill--live::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--ck-success); animation: ck-pulse 1.8s ease-out infinite; }
      @keyframes ck-pulse { 0% { box-shadow: 0 0 0 0 rgba(22, 163, 74, 0.55); } 100% { box-shadow: 0 0 0 10px rgba(22, 163, 74, 0); } }

      .hero h1 { font-size: clamp(2.2rem, 5vw, 3.7rem); font-weight: 800; margin-bottom: var(--sp-4); }
      .grad {
        background: linear-gradient(90deg, #4f46e5, #a78bfa, #f59e0b, #4f46e5); background-size: 250% 100%;
        -webkit-background-clip: text; background-clip: text; color: transparent; animation: ck-gradtext 6s linear infinite;
      }
      :root[data-theme='dark'] .grad { background-image: linear-gradient(90deg, #a5b4fc, #c4b5fd, #fcd34d, #a5b4fc); }
      @keyframes ck-gradtext { to { background-position: -250% 0; } }

      .hero__copy p { max-width: 520px; font-size: 1.1rem; color: var(--ck-text-muted); }
      .hero__cta { display: flex; flex-wrap: wrap; gap: var(--sp-3); margin-top: var(--sp-5); }
      .hero__stats { display: flex; gap: var(--sp-6); margin: var(--sp-6) 0 0; padding: 0; list-style: none; }
      .hero__stats li { display: flex; flex-direction: column; }
      .hero__stats strong { font-size: 1.4rem; }
      .hero__stats span { font-size: 0.85rem; color: var(--ck-text-muted); }

      .hero__art { position: relative; min-height: 400px; }
      .hero__parallax { position: absolute; inset: 0; display: grid; place-items: center; will-change: transform; }
      .blob {
        position: absolute; width: 340px; height: 340px; max-width: 90%; border-radius: 42% 58% 55% 45% / 50% 45% 55% 50%;
        background: linear-gradient(135deg, #c7d2fe, #fde68a); animation: ck-morph 10s ease-in-out infinite alternate;
      }
      :root[data-theme='dark'] .blob { background: linear-gradient(135deg, #3730a3, #7c3aed 60%, #b45309); opacity: 0.85; }
      @keyframes ck-morph { to { border-radius: 58% 42% 45% 55% / 45% 55% 50% 50%; transform: rotate(14deg) scale(1.05); } }
      .mock { position: relative; background: var(--ck-card); border-radius: var(--ck-radius); box-shadow: var(--ck-shadow); transition: background 0.4s; }
      .mock--main { width: 240px; padding: var(--sp-4); transition: transform 0.4s var(--ck-ease); }
      .mock--main:hover { transform: translateY(-6px) rotate(-1.5deg); }
      .mock__img { height: 150px; border-radius: var(--ck-radius-sm); background: linear-gradient(135deg, #6366f1, #a78bfa 55%, #fbbf24); margin-bottom: var(--sp-3); }
      .mock__line { height: 10px; border-radius: 6px; background: var(--ck-border); margin-bottom: var(--sp-2); }
      .mock .w70 { width: 70%; }
      .mock .w40 { width: 40%; }
      .mock__btn { height: 34px; margin-top: var(--sp-3); border-radius: 999px; background: var(--ck-btn); }
      .mock--float { position: absolute; display: flex; flex-direction: column; padding: var(--sp-3) var(--sp-4); font-weight: 700; animation: ck-bob 5s ease-in-out infinite; }
      .mock--float small { font-weight: 500; color: var(--ck-text-muted); }
      .f1.mock { top: 36px; right: 4%; }
      .f2.mock { bottom: 40px; left: 2%; animation-delay: -2.5s; }
      @keyframes ck-bob { 50% { transform: translateY(-12px); } }

      /* ============ MARQUEE ============ */
      .marquee {
        overflow: hidden; padding: 14px 0; background: var(--ck-surface); border-block: 1px solid var(--ck-border);
        -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
        mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
      }
      .marquee__track { display: flex; width: max-content; animation: ck-marquee 30s linear infinite; }
      .marquee:hover .marquee__track { animation-play-state: paused; }
      .marquee__track span { margin-right: 48px; font-weight: 700; font-size: 0.95rem; color: var(--ck-text-muted); white-space: nowrap; }
      @keyframes ck-marquee { to { transform: translateX(-50%); } }

      /* ============ SPOTLIGHT (shared by cards) ============ */
      .cell { height: 100%; perspective: 1000px; }
      .glow {
        position: absolute; inset: 0; z-index: 2; pointer-events: none; opacity: 0; transition: opacity 0.35s;
        background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(129, 140, 248, 0.22), transparent 45%);
      }

      /* ============ HIGHLIGHTS ============ */
      .highlights { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--sp-5); margin-top: var(--sp-7); }
      .highlight {
        position: relative; height: 100%; padding: var(--sp-5); overflow: hidden; background: var(--ck-card);
        border: 1px solid var(--ck-border); border-radius: var(--ck-radius);
        transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
        transition: transform 0.25s ease-out, box-shadow 0.3s, border-color 0.3s, background-color 0.4s;
      }
      .highlight:hover { box-shadow: var(--ck-shadow); border-color: var(--ck-primary); }
      .highlight:hover .glow { opacity: 1; }
      .highlight__icon {
        display: grid; place-items: center; width: 52px; height: 52px; margin-bottom: var(--sp-3); font-size: 1.5rem;
        background: var(--ck-primary-50); border-radius: 14px; transition: transform 0.5s var(--ck-ease);
      }
      .highlight:hover .highlight__icon { transform: rotate(-10deg) scale(1.15); }
      .highlight h3 { font-size: 1.05rem; }
      .highlight p { margin: 0; color: var(--ck-text-muted); font-size: 0.95rem; }

      /* ============ PRODUCTS ============ */
      .products { margin-top: var(--sp-8); }
      .section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--sp-4); flex-wrap: wrap; margin-bottom: var(--sp-5); }
      .section-head h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); margin-bottom: var(--sp-1); }
      .section-head p { color: var(--ck-text-muted); margin: 0; }
      .section-tools { display: flex; align-items: center; flex-wrap: wrap; gap: var(--sp-3); }
      .sort select {
        height: 44px; padding: 0 36px 0 16px; font: inherit; font-weight: 600; color: var(--ck-text); cursor: pointer;
        background: var(--ck-card); border: 1px solid var(--ck-border); border-radius: 999px; transition: border-color 0.2s;
      }
      .sort select:hover, .sort select:focus { border-color: var(--ck-primary); outline: none; }

      .admin-banner {
        margin-bottom: var(--sp-5); padding: var(--sp-3) var(--sp-4); font-size: 0.92rem; color: var(--ck-primary);
        background: var(--ck-primary-50); border: 1px dashed var(--ck-primary); border-radius: var(--ck-radius-sm);
        animation: ck-fade-up 0.4s var(--ck-ease);
      }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(255px, 1fr)); gap: var(--sp-5); }

      .pcard {
        position: relative; display: flex; flex-direction: column; height: 100%; overflow: hidden; background: var(--ck-card);
        border: 1px solid var(--ck-border); border-radius: var(--ck-radius);
        transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); will-change: transform;
        transition: transform 0.25s ease-out, box-shadow 0.35s, border-color 0.35s, background-color 0.4s;
      }
      .pcard:hover { box-shadow: var(--ck-shadow-lg); border-color: var(--ck-primary); }
      .pcard:hover .glow { opacity: 1; }
      .pcard__imgwrap { position: relative; overflow: hidden; aspect-ratio: 4 / 3; background: var(--ck-surface); }
      .pcard__img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.7s var(--ck-ease); }
      .pcard:hover .pcard__img { transform: scale(1.12) rotate(1deg); }
      .pcard__chip {
        position: absolute; top: 12px; left: 12px; padding: 4px 10px; font-size: 0.75rem; font-weight: 700; color: #fff;
        background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(6px); border-radius: 999px;
      }
      .pcard__view {
        position: absolute; left: 50%; bottom: 14px; padding: 8px 16px; font-size: 0.85rem; font-weight: 700; white-space: nowrap;
        color: #fff; background: var(--ck-btn); border-radius: 999px; box-shadow: var(--ck-shadow);
        opacity: 0; transform: translate(-50%, 18px); transition: opacity 0.35s, transform 0.45s var(--ck-ease);
      }
      .pcard:hover .pcard__view { opacity: 1; transform: translate(-50%, 0); }
      @media (hover: none) { .pcard__view { opacity: 1; transform: translate(-50%, 0); } }

      .pcard__body { display: flex; flex-direction: column; flex: 1; padding: var(--sp-4); }
      .pcard__name { font-size: 1.1rem; margin-bottom: var(--sp-1); overflow-wrap: anywhere; }
      .pcard__link::after { content: ''; position: absolute; inset: 0; z-index: 1; }
      .pcard__desc {
        flex: 1; color: var(--ck-text-muted); font-size: 0.93rem; margin-bottom: var(--sp-3); overflow-wrap: anywhere;
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      }
      .pcard__foot { display: flex; align-items: center; justify-content: space-between; }
      .pcard__price { font-size: 1.3rem; font-weight: 800; color: var(--ck-primary); }
      .pcard__arrow {
        display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; font-weight: 700;
        color: var(--ck-primary); background: var(--ck-primary-50); transition: transform 0.4s var(--ck-ease), background 0.3s, color 0.3s;
      }
      .pcard:hover .pcard__arrow { transform: translateX(4px); background: var(--ck-btn); color: #fff; }
      .pcard__admin { position: relative; z-index: 3; display: flex; flex-wrap: wrap; gap: var(--sp-2); margin-top: var(--sp-3); padding-top: var(--sp-3); border-top: 1px dashed var(--ck-border); }

      .sk-line { height: 14px; margin-bottom: var(--sp-3); }
      .sk-line.short { width: 55%; }
      .sk-btn { height: 40px; border-radius: 999px; margin-top: var(--sp-4); }

      .state { text-align: center; padding: var(--sp-7) var(--sp-5); background: var(--ck-surface); border: 1px dashed var(--ck-border); border-radius: var(--ck-radius); animation: ck-fade-up 0.4s var(--ck-ease); }
      .state__icon { font-size: 2.4rem; margin-bottom: var(--sp-2); }
      .state p { color: var(--ck-text-muted); }
      .state--error { background: var(--ck-danger-50); border-color: var(--ck-danger-border); }

      /* ============ PRODUCT PAGE ============ */
      .pdp { padding-top: var(--sp-5); }
      .crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); margin-bottom: var(--sp-5); font-size: 0.9rem; color: var(--ck-text-muted); }
      .crumbs a { font-weight: 600; transition: color 0.2s; }
      .crumbs a:hover { color: var(--ck-primary); }
      .crumbs [aria-current] { color: var(--ck-text); font-weight: 600; overflow-wrap: anywhere; }
      .pdp__grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: var(--sp-7); align-items: start; }
      .pdp__sk-img { aspect-ratio: 4 / 3; border-radius: var(--ck-radius-lg); }
      .pdp__media {
        position: relative; overflow: hidden; aspect-ratio: 4 / 3; border-radius: var(--ck-radius-lg); cursor: zoom-in;
        border: 1px solid var(--ck-border); box-shadow: var(--ck-shadow);
      }
      .pdp__media img { width: 100%; height: 100%; object-fit: cover; transform-origin: var(--mx, 50%) var(--my, 50%); transition: transform 0.5s var(--ck-ease); }
      .pdp__media:hover img { transform: scale(1.45); }
      .pdp__zoom {
        position: absolute; right: 14px; bottom: 14px; padding: 6px 12px; font-size: 0.78rem; font-weight: 700; color: #fff;
        background: rgba(15, 23, 42, 0.5); backdrop-filter: blur(6px); border-radius: 999px; transition: opacity 0.3s;
      }
      .pdp__media:hover .pdp__zoom { opacity: 0; }
      .pdp__info h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); font-weight: 800; overflow-wrap: anywhere; }
      .pdp__price {
        margin-bottom: var(--sp-4); font-size: 2.1rem; font-weight: 800; color: var(--ck-primary);
      }
      .pdp__desc { color: var(--ck-text-muted); font-size: 1.05rem; overflow-wrap: anywhere; }
      .pdp__perks { display: grid; gap: var(--sp-2); margin: var(--sp-5) 0; padding: var(--sp-4); list-style: none; background: var(--ck-surface); border: 1px solid var(--ck-border); border-radius: var(--ck-radius); }
      .pdp__perks li { display: flex; gap: var(--sp-3); font-weight: 600; font-size: 0.95rem; }
      .pdp__perks li span { display: grid; place-items: center; flex-shrink: 0; width: 22px; height: 22px; font-size: 0.75rem; color: #fff; background: var(--ck-success); border-radius: 50%; }
      .pdp__actions { display: flex; flex-wrap: wrap; gap: var(--sp-3); }
      .pdp__admin { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2); margin-top: var(--sp-5); padding: var(--sp-3) var(--sp-4); background: var(--ck-primary-50); border: 1px dashed var(--ck-primary); border-radius: var(--ck-radius-sm); }
      .related { margin-top: var(--sp-8); }

      /* ============ DIALOGS ============ */
      .overlay { position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; padding: var(--sp-4); background: rgba(5, 8, 20, 0.6); backdrop-filter: blur(4px); animation: ck-fade 0.2s ease; }
      @keyframes ck-fade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes ck-pop { from { opacity: 0; transform: translateY(18px) scale(0.96); } to { opacity: 1; transform: none; } }
      .dialog {
        position: relative; width: 100%; max-width: 520px; max-height: 92vh; overflow-y: auto; padding: var(--sp-6);
        background: var(--ck-card); border: 1px solid var(--ck-border); border-radius: var(--ck-radius-lg);
        box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35); animation: ck-pop 0.35s var(--ck-ease);
      }
      .dialog--sm { max-width: 420px; }
      .dialog__close { position: absolute; top: 14px; right: 14px; width: 36px; height: 36px; border: 0; border-radius: 50%; background: var(--ck-surface); color: var(--ck-text); cursor: pointer; font-size: 0.95rem; transition: background 0.2s, transform 0.3s var(--ck-ease); }
      .dialog__close:hover { background: var(--ck-border); transform: rotate(90deg); }
      .dialog__actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--sp-3); margin-top: var(--sp-5); }

      .field { margin-bottom: var(--sp-4); }
      .field label { display: block; margin-bottom: 6px; font-weight: 600; font-size: 0.92rem; }
      .req { color: var(--ck-danger); }
      .field input, .field textarea {
        width: 100%; padding: 12px 14px; font: inherit; color: var(--ck-text); resize: vertical;
        border: 1px solid var(--ck-border); border-radius: var(--ck-radius-sm); background: var(--ck-surface);
        transition: border-color 0.2s, box-shadow 0.2s, background 0.3s;
      }
      .field input:focus, .field textarea:focus { outline: none; background: var(--ck-card); border-color: var(--ck-primary); box-shadow: 0 0 0 4px var(--ck-primary-50); }
      .field .invalid { border-color: var(--ck-danger); }
      .err { display: block; margin-top: 4px; color: var(--ck-danger); font-size: 0.84rem; }
      .form-error { margin-bottom: var(--sp-4); padding: var(--sp-3) var(--sp-4); color: var(--ck-danger); background: var(--ck-danger-50); border: 1px solid var(--ck-danger-border); border-radius: var(--ck-radius-sm); font-size: 0.92rem; }

      /* ============ TOASTS ============ */
      .toasts { position: fixed; left: 50%; bottom: var(--sp-4); z-index: 400; display: flex; flex-direction: column; align-items: center; gap: var(--sp-2); transform: translateX(-50%); max-width: calc(100vw - 32px); pointer-events: none; }
      @keyframes ck-toast-in { from { opacity: 0; transform: translateY(24px) scale(0.95); } to { opacity: 1; transform: none; } }
      .toast {
        display: flex; align-items: center; gap: var(--sp-3); padding: 12px 18px; color: #fff; font-weight: 600; font-size: 0.92rem;
        background: #0f172a; border-left: 4px solid var(--ck-success); border-radius: var(--ck-radius-sm);
        box-shadow: var(--ck-shadow); animation: ck-toast-in 0.4s var(--ck-ease);
      }
      :root[data-theme='dark'] .toast { background: #1e2a52; }
      .toast--error { border-left-color: var(--ck-danger); }

      /* ============ CTA ============ */
      .cta { margin-top: var(--sp-8); }
      .cta__box {
        display: flex; align-items: center; justify-content: space-between; gap: var(--sp-5); padding: var(--sp-7) var(--sp-6); color: #fff;
        background: linear-gradient(120deg, #4f46e5, #7c3aed, #6366f1, #4f46e5); background-size: 300% 100%;
        border-radius: var(--ck-radius-lg); animation: ck-gradmove 12s ease-in-out infinite alternate;
      }
      @keyframes ck-gradmove { to { background-position: 100% 0; } }
      .cta__box h2 { margin-bottom: var(--sp-2); }
      .cta__box p { margin: 0; opacity: 0.9; }
      .cta__box .btn-primary { background: #fff; color: #4f46e5; box-shadow: none; white-space: nowrap; }

      /* ============ FOOTER ============ */
      .footer { margin-top: var(--sp-8); background: var(--ck-footer-bg); color: #cbd5e1; transition: background 0.4s; }
      .footer__grid { display: grid; grid-template-columns: 2fr 1fr 1fr; gap: var(--sp-6); padding-block: var(--sp-7); }
      .logo { font-size: 1.5rem; font-weight: 800; color: #fff; letter-spacing: -0.03em; }
      .logo span { color: #a5b4fc; }
      .footer__brand p { margin-top: var(--sp-3); max-width: 340px; color: #94a3b8; }
      .footer nav { display: flex; flex-direction: column; gap: var(--sp-2); }
      .footer nav h4 { color: #fff; font-size: 0.95rem; margin-bottom: var(--sp-2); }
      .footer nav a { color: #94a3b8; width: fit-content; transition: color 0.2s, transform 0.2s; }
      .footer nav a:hover { color: #fff; transform: translateX(3px); }
      .footer__bottom { border-top: 1px solid rgba(255, 255, 255, 0.1); padding-block: var(--sp-4); color: #94a3b8; }

      /* ============ RESPONSIVE ============ */
      @media (max-width: 980px) {
        .highlights { grid-template-columns: repeat(2, 1fr); }
        .pdp__grid { grid-template-columns: 1fr; gap: var(--sp-5); }
      }
      @media (max-width: 860px) {
        .header__inner { flex-wrap: wrap; height: auto; padding-block: var(--sp-3); gap: var(--sp-3); }
        .brand { order: 1; }
        .tools { order: 2; margin-left: auto; }
        .burger { display: block; }
        .search { order: 3; flex: 1 1 100%; max-width: none; }
        .nav { display: none; }

        .mobile { display: grid; grid-template-rows: 0fr; border-top: 1px solid transparent; transition: grid-template-rows 0.35s var(--ck-ease); }
        .mobile.open { grid-template-rows: 1fr; border-color: var(--ck-border); }
        .mobile__inner { overflow: hidden; display: flex; flex-direction: column; }
        .mobile a { padding: 14px 0; font-weight: 600; border-bottom: 1px solid var(--ck-border); }

        .hero__inner { grid-template-columns: 1fr; padding-block: var(--sp-7); }
        .hero__art { min-height: 320px; }
        .cta__box { flex-direction: column; align-items: flex-start; padding: var(--sp-6) var(--sp-5); }
      }
      @media (max-width: 700px) {
        .footer__grid { grid-template-columns: 1fr 1fr; }
        .footer__brand { grid-column: 1 / -1; }
      }
      @media (max-width: 600px) {
        .container { padding-inline: var(--sp-4); }
        .dialog { padding: var(--sp-5); }
      }
      @media (max-width: 520px) {
        .highlights { grid-template-columns: 1fr; }
        .hero__cta .btn { flex: 1; }
        .hero__stats { gap: var(--sp-5); }
        .admin-btn span { display: none; }
        .admin-btn { padding: 0 12px; }
        .dialog__actions .btn { flex: 1; }
        .section-tools { width: 100%; }
        .sort { flex: 1; }
        .sort select { width: 100%; }
      }

      /* ============ REDUCED MOTION ============ */
      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        *, *::before, *::after {
          animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important;
        }
        .reveal, .sr { opacity: 1; transform: none; }
        .marquee__track { animation: none; }
        .pcard, .highlight { transform: none !important; }
      }
    `,
  ],
})
export class AppComponent {
  private readonly api = inject(ProductService);
  private readonly fb = inject(FormBuilder);

  readonly year = new Date().getFullYear();
  readonly image = PRODUCT_IMAGE;
  readonly skeletons = [1, 2, 3, 4];
  readonly twice = [0, 1];

  // Static marketing copy only. Product data always comes from the backend.
  readonly marquee = ['Fast delivery', 'Secure checkout', 'Easy returns', 'Friendly support', 'Honest prices', 'Fresh arrivals'];
  readonly perks = ['Fast, reliable delivery', 'Secure checkout', 'Easy returns', 'Friendly support'];
  readonly highlights = [
    { icon: '🚚', title: 'Fast delivery', text: 'Quick, reliable shipping to your doorstep.' },
    { icon: '🛡️', title: 'Secure checkout', text: 'Your data and payments stay protected.' },
    { icon: '↩️', title: 'Easy returns', text: 'Changed your mind? Returns are hassle-free.' },
    { icon: '💬', title: 'Friendly support', text: 'Real people ready to help, every day.' },
  ];

  /* ---- Theme ---- */
  readonly theme = signal<Theme>(this.readThemePref());

  /* ---- Scroll / UI state ---- */
  readonly scrolled = signal(false);
  readonly scrollY = signal(0);
  readonly progress = signal(0);
  readonly menuOpen = signal(false);
  readonly activeLink = signal<'home' | 'products'>('home');
  readonly adminMode = signal(false);
  readonly parallax = computed(() => Math.min(this.scrollY(), 800) * 0.14);
  readonly showTop = computed(() => this.scrollY() > 600);
  private ticking = false;

  /* ---- Routing (hash based: #/ and #/product/ID) ---- */
  readonly route = signal<Route>({ name: 'home' });
  readonly isProduct = computed(() => this.route().name === 'product');
  private pendingScroll: string | null = null;
  private homeScroll = 0;

  /* ---- Data state ---- */
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');

  /* ---- Product page ---- */
  readonly product = signal<Product | null>(null);
  readonly productLoading = signal(false);
  readonly productError = signal('');
  readonly related = computed(() => {
    const r = this.route();
    if (r.name !== 'product') return [];
    return this.products().filter((p) => p.id !== r.id).slice(0, 4);
  });

  /* ---- Search (debounced) + sort ---- */
  readonly searchText = signal('');
  readonly query = signal('');
  readonly sort = signal<SortKey>('default');
  private readonly search$ = new Subject<string>();

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    let list = this.products();
    if (q) {
      list = list.filter(
        (p) => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
      );
    }
    const copy = [...list];
    switch (this.sort()) {
      case 'price-asc':
        return copy.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return copy.sort((a, b) => b.price - a.price);
      case 'name':
        return copy.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
      default:
        return copy;
    }
  });

  /* ---- Add / edit form ---- */
  readonly formOpen = signal(false);
  readonly editing = signal<Product | null>(null);
  readonly saving = signal(false);
  readonly formError = signal('');
  readonly form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(255)]),
    description: this.fb.nonNullable.control('', [Validators.maxLength(255)]),
    price: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
  });

  /* ---- Delete ---- */
  readonly deleteTarget = signal<Product | null>(null);
  readonly deleting = signal(false);

  /* ---- Toasts ---- */
  readonly toasts = signal<Toast[]>([]);
  private toastId = 0;

  private readonly currency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });

  constructor() {
    document.documentElement.setAttribute('data-theme', this.theme());

    this.search$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((q) => {
        this.query.set(q);
        if (q.trim() && this.isProduct()) {
          this.pendingScroll = 'products';
          location.hash = '#/';
        }
      });

    this.load();
    this.applyRoute();
  }

  /* =============== Theme =============== */
  private readThemePref(): Theme {
    try {
      const saved = localStorage.getItem('ck-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      /* storage unavailable */
    }
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  toggleTheme(ev: MouseEvent): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    const apply = () => document.documentElement.setAttribute('data-theme', next);
    const doc = document as ThemeDoc;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.theme.set(next);
    try {
      localStorage.setItem('ck-theme', next);
    } catch {
      /* ignore */
    }

    if (!doc.startViewTransition || reduce) {
      apply();
      return;
    }

    const rect = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transition = doc.startViewTransition(apply);
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
      );
    });
  }

  /* =============== Routing =============== */
  @HostListener('window:hashchange')
  onHashChange(): void {
    this.applyRoute();
  }

  private parseRoute(): Route {
    const m = /^#\/product\/(\d+)\/?$/.exec(location.hash);
    return m ? { name: 'product', id: Number(m[1]) } : { name: 'home' };
  }

  private applyRoute(): void {
    const previous = this.route();
    const next = this.parseRoute();
    this.closeMenu();

    if (next.name === 'product') {
      if (previous.name === 'home') this.homeScroll = window.scrollY;
      this.route.set(next);
      this.activeLink.set('products');
      window.scrollTo({ top: 0, behavior: 'auto' });
      this.loadProduct(next.id);
    } else {
      this.route.set(next);
      this.product.set(null);
      document.title = 'CurdKart – Fresh shopping, made simple';
      const target = this.pendingScroll;
      const restore = this.homeScroll;
      this.pendingScroll = null;
      setTimeout(() => {
        if (target) document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
        else window.scrollTo({ top: restore, behavior: 'auto' });
        this.measure();
      }, 80);
    }
  }

  goTo(event: Event, section: 'home' | 'products' | 'why'): void {
    event.preventDefault();
    this.closeMenu();
    if (this.route().name === 'home') {
      if (section === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
      else document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      this.pendingScroll = section === 'home' ? null : section;
      if (section === 'home') this.homeScroll = 0;
      location.hash = '#/';
    }
  }

  /* =============== Data =============== */
  load(showLoader = true): void {
    if (showLoader) this.loading.set(true);
    this.loadError.set('');
    this.api.getAll().subscribe({
      next: (list) => {
        this.products.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loadError.set(toMessage(err, 'Something went wrong while loading products.'));
        this.loading.set(false);
      },
    });
  }

  private isCurrent(id: number): boolean {
    const r = this.route();
    return r.name === 'product' && r.id === id;
  }

  loadProduct(id: number): void {
    const cached = this.products().find((p) => p.id === id) ?? null;
    this.product.set(cached);
    this.productError.set('');
    this.productLoading.set(!cached);
    if (cached) document.title = cached.name + ' – CurdKart';

    this.api.getById(id).subscribe({
      next: (p) => {
        if (!this.isCurrent(id)) return;
        this.product.set(p);
        this.productLoading.set(false);
        document.title = p.name + ' – CurdKart';
      },
      error: (err) => {
        if (!this.isCurrent(id)) return;
        const notFound = err instanceof HttpErrorResponse && err.status === 404;
        if (!this.product() || notFound) {
          this.product.set(null);
          this.productError.set(toMessage(err, 'Could not load this product.'));
        }
        this.productLoading.set(false);
      },
    });
  }

  money(value: number): string {
    return this.currency.format(Number(value) || 0);
  }

  copyLink(): void {
    const url = location.href;
    if (!navigator.clipboard) {
      this.toast('error', 'Copy is not supported in this browser');
      return;
    }
    navigator.clipboard.writeText(url).then(
      () => this.toast('success', 'Product link copied'),
      () => this.toast('error', 'Could not copy the link')
    );
  }

  /* =============== Scroll / header / search =============== */
  @HostListener('window:scroll')
  onScroll(): void {
    if (this.ticking) return;
    this.ticking = true;
    requestAnimationFrame(() => {
      this.ticking = false;
      this.measure();
    });
  }

  private measure(): void {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.scrollY.set(y);
    this.scrolled.set(y > 8);
    this.progress.set(max > 0 ? Math.min(1, y / max) : 0);
    if (this.route().name === 'home') {
      const el = document.getElementById('products');
      const inProducts = !!el && el.getBoundingClientRect().top < window.innerHeight * 0.45;
      this.activeLink.set(inProducts ? 'products' : 'home');
    }
  }

  scrollTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.deleteTarget() && !this.deleting()) this.cancelDelete();
    else if (this.formOpen() && !this.saving()) this.closeForm();
  }

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }
  closeMenu(): void {
    this.menuOpen.set(false);
  }

  toggleAdmin(): void {
    this.adminMode.update((v) => !v);
    this.toast('success', this.adminMode() ? 'Admin mode enabled' : 'Admin mode disabled');
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchText.set(value);
    this.search$.next(value);
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    this.query.set(this.searchText());
    this.closeMenu();
    if (this.route().name === 'home') {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      this.pendingScroll = 'products';
      location.hash = '#/';
    }
  }

  clearSearch(): void {
    this.searchText.set('');
    this.query.set('');
    this.search$.next('');
  }

  onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as SortKey);
  }

  /* =============== Add / Edit =============== */
  openForm(p?: Product): void {
    this.editing.set(p ?? null);
    this.formError.set('');
    this.form.reset({
      name: p?.name ?? '',
      description: p?.description ?? '',
      price: p?.price ?? null,
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    if (this.saving()) return;
    this.formOpen.set(false);
  }

  fieldError(field: 'name' | 'description' | 'price'): string {
    const c = this.form.controls[field];
    if (!c.errors || !(c.touched || c.dirty)) return '';
    if (c.errors['required']) return field === 'price' ? 'Price is required.' : 'Name is required.';
    if (c.errors['maxlength']) return 'Maximum 255 characters allowed.';
    if (c.errors['min']) return 'Price cannot be negative.';
    return 'Invalid value.';
  }

  save(): void {
    if (this.saving()) return; // prevent duplicate submissions
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const payload: ProductPayload = {
      name: raw.name.trim(),
      description: raw.description.trim(),
      price: Number(raw.price),
    };
    const current = this.editing();

    this.saving.set(true);
    this.formError.set('');
    const request = current ? this.api.update(current.id, payload) : this.api.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.toast('success', current ? 'Product updated successfully' : 'Product added successfully');
        this.load(false); // refresh listing
        const r = this.route();
        if (current && r.name === 'product' && r.id === current.id) this.loadProduct(current.id);
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(toMessage(err, 'Could not save the product. Please try again.'));
      },
    });
  }

  /* =============== Delete =============== */
  cancelDelete(): void {
    if (this.deleting()) return;
    this.deleteTarget.set(null);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target || this.deleting()) return;
    this.deleting.set(true);
    this.api.delete(target.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.toast('success', 'Product deleted');
        this.load(false);
        if (this.isCurrent(target.id)) {
          this.pendingScroll = 'products';
          location.hash = '#/';
        }
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.toast('error', toMessage(err, 'Could not delete the product.'));
      },
    });
  }

  /* =============== Toasts =============== */
  private toast(type: Toast['type'], text: string): void {
    const id = ++this.toastId;
    this.toasts.update((list) => [...list, { id, type, text }]);
    setTimeout(() => this.toasts.update((list) => list.filter((t) => t.id !== id)), 4000);
  }
}
