import {
  Component,
  input,
  viewChild,
  ElementRef,
  effect,
  signal,
} from "@angular/core";
import { Article, Series } from "../core/models";
import { paint } from "./draw";
@Component({
  selector: "sheet-view",
  template: `
    <canvas #canvas [attr.aria-label]="article().title"></canvas>
    @if (warning()) {
      <small class="error">Acorta el texto de esta lámina.</small>
    }
  `,
})
export class Sheet {
  article = input.required<Article>();
  styleData = input.required<Series>();
  index = input(0);
  revision = input("");
  canvas = viewChild.required<ElementRef<HTMLCanvasElement>>("canvas");
  warning = signal(false);
  constructor() {
    effect((onCleanup) => {
      const el = this.canvas().nativeElement,
        a = this.article(),
        s = this.styleData(),
        i = this.index();
      this.revision();
      let stale = false;
      onCleanup(() => (stale = true));
      document.fonts
        .load("850 42px Montserrat")
        .then(async () => {
          if (stale) {
            return;
          }
          const temp = document.createElement("canvas");
          const warn = await paint(temp, a, s, i);
          if (stale) {
            return;
          }
          el.width = temp.width;
          el.height = temp.height;
          el.getContext("2d")!.drawImage(temp, 0, 0);
          this.warning.set(warn);
        })
        .catch(() => this.warning.set(true));
    });
  }
}
