import { BreakpointObserver } from "@angular/cdk/layout";
import { toSignal } from "@angular/core/rxjs-interop";
import { Component, computed, inject } from "@angular/core";
import { SkeletonModule } from "primeng/skeleton";
import { ActionButton } from "../common/ui/action-button/action-button";
import { PageHeader } from "../common/ui/page-header/page-header";
import { Studio } from "../core/studio";

@Component({
  selector: "calendar-view",
  imports: [ActionButton, PageHeader, SkeletonModule],
  template: `
    <div class="page fill">
      <app-page-header
        class="calendar-header"
        heading="Calendario"
        lead="Fechas de Colombia. Registro local, sin sincronización con LinkedIn."
      >
        <app-action-button
          label="Anterior"
          [iconOnly]="compact().matches"
          icon="chevron-left"
          (click)="move(-1)"
        />
        <strong class="month">{{ label() }}</strong>
        <app-action-button
          label="Siguiente"
          [iconOnly]="compact().matches"
          icon="chevron-right"
          (click)="move(1)"
        />
      </app-page-header>
      <div class="list-scroll">
        <div class="week" [class.agenda]="compact().matches">
          @for (d of weekdays; track d) {
            <strong class="weekday">{{ d }}</strong>
          }
          @for (day of days(); track $index) {
            <div class="day" [class.placeholder]="!day">
              <span class="number">
                @if (compact().matches && day) {
                  {{ weekdays[$index % 7] }}
                }
                {{ day || "" }}
              </span>
              @if (!st.loaded() && day) {
                <p-skeleton height="1.75rem" />
              }
              @for (a of entries(day); track a.id) {
                <button
                  type="button"
                  class="entry"
                  [attr.data-status]="a.status"
                  (click)="st.edit(a)"
                >
                  <span class="entry-meta"
                    >{{ a.date.slice(-5) }} · {{ a.status }}</span
                  >
                  {{ a.title }}
                </button>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class Calendar {
  st = inject(Studio);
  readonly compact = toSignal(
    inject(BreakpointObserver).observe("(max-width: 48rem)"),
    { requireSync: true },
  );
  weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  month = computed(() => {
    const [y, m] = (this.st.params()["mes"] ?? "").split("-").map(Number);
    return y && m ? new Date(y, m - 1, 1) : new Date();
  });

  move(n: number) {
    const next = new Date(
      this.month().getFullYear(),
      this.month().getMonth() + n,
      1,
    );
    const mes =
      next.getFullYear() + "-" + String(next.getMonth() + 1).padStart(2, "0");
    this.st.set({ mes });
  }

  label() {
    return this.month().toLocaleDateString("es-CO", {
      month: "long",
      year: "numeric",
    });
  }

  days() {
    const y = this.month().getFullYear();
    const m = this.month().getMonth();
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    const length = new Date(y, m + 1, 0).getDate();
    return [...Array(lead).fill(0), ...Array.from({ length }, (_, i) => i + 1)];
  }

  entries(day: number) {
    if (!day) {
      return [];
    }
    const target = new Date(
      this.month().getFullYear(),
      this.month().getMonth(),
      day,
    ).toDateString();
    return this.st
      .articles()
      .filter(
        (a) =>
          a.date &&
          a.status !== "Archivado" &&
          new Date(a.date).toDateString() === target,
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}
