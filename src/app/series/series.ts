import { Component, Input, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { InputTextModule } from "primeng/inputtext";
import { SelectModule } from "primeng/select";
import { ActionButton } from "../common/ui/action-button/action-button";
import { CardSkeleton } from "../common/ui/skeleton/skeleton";
import { Dialog } from "../common/ui/dialog/dialog";
import { Field } from "../common/ui/field/field";
import { PageHeader } from "../common/ui/page-header/page-header";
import { base, fresh, type Series } from "../core/models";
import { Studio } from "../core/studio";
import { Sheet } from "../preview/sheet";

@Component({
  selector: "series-list",
  imports: [ActionButton, CardSkeleton, PageHeader, Sheet],
  template: `
    <div class="page fill">
      <app-page-header heading="Series">
        <app-action-button
          variant="primary"
          label="Nueva serie"
          icon="plus"
          (click)="st.set({ diseno: 'nueva' }, true)"
        />
      </app-page-header>
      <div class="list-scroll">
        <div class="cards">
          @if (!st.loaded()) {
            <app-card-skeleton [count]="4" [series]="true" />
          } @else {
            @for (s of st.styles(); track s.id) {
              <article class="card">
                <button
                  type="button"
                  class="thumb"
                  [attr.aria-label]="'Ver artículos de ' + s.name"
                  (click)="st.go('/biblioteca', { serie: s.id })"
                >
                  <sheet-view [article]="sample(s)" [styleData]="s" />
                </button>
                <div class="info">
                  <h2>{{ s.name }}</h2>
                  <p>{{ s.layout }}, {{ s.font }}</p>
                  <div class="card-actions">
                    <app-action-button
                      label="Diseño"
                      icon="cog"
                      (click)="st.set({ diseno: s.id }, true)"
                    />
                    <app-action-button
                      label="Artículos"
                      icon="arrow-right"
                      (click)="st.go('/biblioteca', { serie: s.id })"
                    />
                  </div>
                </div>
              </article>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class SeriesList {
  st = inject(Studio);

  sample(s: Series) {
    const found = this.st.articles().find((x) => x.seriesId === s.id);
    return found ?? { ...fresh(s, 1), title: s.name };
  }
}

@Component({
  selector: "designer-view",
  templateUrl: "designer.html",
  imports: [
    FormsModule,
    InputTextModule,
    SelectModule,
    ActionButton,
    Dialog,
    Field,
    Sheet,
  ],
})
export class Designer implements OnInit {
  @Input({ required: true }) id!: string;
  st = inject(Studio);
  s: Series = { ...base };
  layouts = ["Papel", "Editorial", "Plano"];
  fonts = ["Montserrat", "Georgia", "Arial"];
  sample = {
    ...fresh(base, 1),
    title: "Tu próxima guía",
    topic: "Ingeniería de software",
  };
  colors = [
    ["accent", "Acento"],
    ["ink", "Texto"],
    ["paper", "Fondo"],
    ["alert", "Alerta"],
  ] as const;

  ngOnInit() {
    const found = this.st.styles().find((x) => String(x.id) === this.id);
    this.s = found ? { ...found } : { ...base, id: this.st.newId(), name: "" };
  }

  save() {
    this.st.run(() => this.st.saveStyle(this.s), "serie");
  }

  close() {
    this.st.set({ diseno: null });
  }

  get key() {
    return JSON.stringify(this.s);
  }

  layout() {
    const palettes = {
      Papel: ["#1549df", "#112137", "#f9f8f2", "#c43c24"],
      Editorial: ["#ffb360", "#ffffff", "#13233e", "#ff8585"],
      Plano: ["#07ccaa", "#ebfff7", "#092b2c", "#ff8a82"],
    };
    this.colors.forEach(([k], i) => {
      this.s[k] = palettes[this.s.layout][i];
    });
  }
}
