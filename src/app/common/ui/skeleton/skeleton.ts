import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { SkeletonModule } from "primeng/skeleton";

@Component({
  selector: "app-card-skeleton",
  imports: [SkeletonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "aria-busy": "true", "aria-label": "Cargando" },
  template: `
    @for (n of items(); track n) {
      <article class="card">
        <div class="thumb">
          <p-skeleton width="13.125rem" height="16.4rem" />
        </div>
        <div class="info">
          <p-skeleton width="40%" height="0.75rem" />
          <p-skeleton width="85%" height="1rem" />
          <p-skeleton width="55%" height="1.5rem" />
          <div class="card-actions">
            <p-skeleton width="6rem" height="2.375rem" />
            <p-skeleton width="7rem" height="2.375rem" />
          </div>
        </div>
      </article>
    }
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class CardSkeleton {
  count = input(8);

  items() {
    return Array.from({ length: this.count() }, (_, i) => i);
  }
}
