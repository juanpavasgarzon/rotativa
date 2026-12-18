import { Component, HostListener, inject, signal } from "@angular/core";
import { RouterLink, RouterOutlet } from "@angular/router";
import { ProgressBarModule } from "primeng/progressbar";
import { ToastModule } from "primeng/toast";
import { ActionButton } from "./common/ui/action-button/action-button";
import { Dialog } from "./common/ui/dialog/dialog";
import { Icon, type IconName } from "./common/ui/icon/icon";
import { Studio } from "./core/studio";
import { Designer } from "./series/series";

interface NavLink {
  label: string;
  path: string;
  view: string;
  icon: IconName;
}

@Component({
  selector: "app-root",
  templateUrl: "app.html",
  imports: [
    RouterLink,
    RouterOutlet,
    ProgressBarModule,
    ToastModule,
    ActionButton,
    Dialog,
    Icon,
    Designer,
  ],
})
export class App {
  st = inject(Studio);
  menu = signal(false);
  nav: NavLink[] = [
    {
      label: "Biblioteca",
      path: "/biblioteca",
      view: "biblioteca",
      icon: "objects-column",
    },
    { label: "Series", path: "/series", view: "series", icon: "palette" },
    {
      label: "Calendario",
      path: "/calendario",
      view: "calendario",
      icon: "calendar",
    },
  ];

  reload = () => this.st.refresh();

  @HostListener("window:beforeunload", ["$event"])
  warn(e: BeforeUnloadEvent) {
    if (this.st.dirty()) {
      e.preventDefault();
    }
  }

  @HostListener("window:focus")
  refocus() {
    if (!this.st.dirty()) {
      this.st.refresh(false).catch(() => undefined);
    }
  }
}
