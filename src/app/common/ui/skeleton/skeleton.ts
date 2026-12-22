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
          <p-skeleton class="cover-placeholder" height="100%" />
        </div>
        <div class="info">
          @if (series()) {
            <p-skeleton width="65%" height="1.5rem" />
            <p-skeleton width="45%" height="1.25rem" />
          } @else {
            <p-skeleton width="55%" height="1.125rem" />
            <p-skeleton width="85%" height="1.4rem" />
            <div class="meta">
              <p-skeleton width="8rem" height="var(--control)" />
              <p-skeleton width="6rem" height="1rem" />
            </div>
          }
          <div class="card-actions">
            <p-skeleton width="6rem" height="var(--control)" />
            <p-skeleton width="7rem" height="var(--control)" />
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
  series = input(false);

  items() {
    return Array.from({ length: this.count() }, (_, i) => i);
  }
}
