import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { IconFieldModule } from "primeng/iconfield";
import { InputIconModule } from "primeng/inputicon";
import { InputTextModule } from "primeng/inputtext";
import { SelectModule } from "primeng/select";
import { SelectButtonModule } from "primeng/selectbutton";
import { TabsModule } from "primeng/tabs";
import { formatDate } from "@angular/common";
import { DatePickerModule } from "primeng/datepicker";
import { Dialog } from "../common/ui/dialog/dialog";
import { Field } from "../common/ui/field/field";
import { Article, article, needsDate, pad } from "../core/models";
import { ActionButton } from "../common/ui/action-button/action-button";
import { Icon } from "../common/ui/icon/icon";
import { PageHeader } from "../common/ui/page-header/page-header";
import { CardSkeleton } from "../common/ui/skeleton/skeleton";
import { Studio } from "../core/studio";
import { Sheet } from "../preview/sheet";

const severities = {
  Borrador: "secondary",
  Listo: "success",
  Planificado: "info",
  Programado: "info",
  Publicado: "success",
  Archivado: "secondary",
} as const;

@Component({
  selector: "library-view",
  templateUrl: "library.html",
  imports: [
    CardSkeleton,
    FormsModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    SelectButtonModule,
    TabsModule,
    DatePickerModule,
    Dialog,
    Field,
    Sheet,
    Icon,
    ActionButton,
    PageHeader,
  ],
})
export class Library {
  st = inject(Studio);
  pad = pad;
  pageSize = 12;
  shown = signal(this.pageSize);
  sentinel = viewChild<ElementRef<HTMLElement>>("sentinel");
  severities = severities;
  statuses = article.shape.status.options;
  tabs = ["Todos", ...this.statuses];
  pending = computed(() => {
    const params = this.st.params();
    const status = article.shape.status.safeParse(params["destino"]);
    const item = this.st
      .articles()
      .find((a) => a.id === params["fechaArticulo"]);
    if (!item || !status.success || !needsDate(status.data)) {
      return null;
    }
    return { item, status: status.data };
  });
  when = signal<Date | null>(null);
  sorts = [
    { label: "N.º de edición", value: "Serie" },
    { label: "Fecha", value: "Fecha" },
    { label: "Título", value: "Título" },
  ];
  modes = [
    { label: "Cuadrícula", value: "cuadricula", icon: "grid-2" },
    { label: "Lista", value: "lista", icon: "list" },
  ];

  tab = computed(() => this.st.params()["estado"] ?? "Todos");
  query = computed(() => this.st.params()["q"] ?? "");
  sort = computed(() => this.st.params()["orden"] ?? "Serie");
  mode = computed(() => this.st.params()["modo"] ?? "cuadricula");

  scope = computed(() =>
    this.st
      .articles()
      .filter((x) => !this.st.selected() || this.st.selected() === x.seriesId),
  );

  filtered = computed(() => {
    const norm = (s: string) =>
      s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const found = this.scope().filter((x) => {
      const matchesTab =
        this.tab() === "Todos"
          ? x.status !== "Archivado"
          : x.status === this.tab();
      const text = norm(x.title + " " + x.topic + " " + x.post);
      return matchesTab && text.includes(norm(this.query()));
    });
    return found.sort((x, y) => {
      if (this.sort() === "Título") {
        return x.title.localeCompare(y.title);
      }
      if (this.sort() === "Fecha") {
        return y.date.localeCompare(x.date);
      }
      return x.seriesId - y.seriesId || x.number - y.number;
    });
  });

  visible = computed(() => this.filtered().slice(0, this.shown()));

  hasMore = computed(() => this.filtered().length > this.shown());

  constructor() {
    effect(() => {
      this.tab();
      this.query();
      this.sort();
      this.st.selected();
      this.shown.set(this.pageSize);
    });
    effect((onCleanup) => {
      this.shown();
      const el = this.sentinel()?.nativeElement;
      if (!el) {
        return;
      }
      const watcher = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            this.shown.update((n) => n + this.pageSize);
          }
        },
        { rootMargin: "200px" },
      );
      watcher.observe(el);
      onCleanup(() => watcher.disconnect());
    });
  }

  summary() {
    const series = this.st.selected() ? 1 : this.st.styles().length;
    const noun = series > 1 ? "series" : "serie";
    return this.count("Todos") + " artículos, " + series + " " + noun;
  }

  count(tab: string) {
    return this.scope().filter((x) =>
      tab === "Todos" ? x.status !== "Archivado" : x.status === tab,
    ).length;
  }

  label(tab: string) {
    const plurals: Record<string, string> = {
      Borrador: "Borradores",
      Listo: "Listos",
      Planificado: "Planificados",
      Programado: "Programados",
      Publicado: "Publicados",
      Archivado: "Archivados",
    };
    return plurals[tab] ?? tab;
  }

  setTab(value: string | number | undefined) {
    this.st.set({ estado: value === "Todos" ? null : value });
  }

  closeDate() {
    this.when.set(null);
    return this.st.set({ fechaArticulo: null, destino: null });
  }

  async changeStatus(
    a: Article,
    status: Article["status"],
    when?: Date | null,
  ) {
    if (status === a.status || this.st.busy()) {
      return;
    }
    if (status === "Archivado") {
      const ok = await this.st.ask(
        "Archivar artículo",
        "¿Archivar «" + a.title + "»?",
        "Archivar",
        "Cancelar",
        true,
      );
      if (!ok) {
        return;
      }
    }
    const date = when ? formatDate(when, "yyyy-MM-ddTHH:mm", "en-US") : a.date;
    if (needsDate(status) && !date) {
      this.when.set(null);
      await this.st.set({ fechaArticulo: a.id, destino: status });
      return;
    }
    await this.st.run(async () => {
      await this.st.save({ ...a, status, date });
      if (when) {
        await this.closeDate();
      }
      if (this.tab() === a.status && !this.count(a.status)) {
        this.setTab("Todos");
      }
      this.st.notify("Estado actualizado a " + status);
    }, "estado");
  }

  date(a: Article) {
    if (!a.date) {
      return a.slides.length + " láminas";
    }
    const day = new Date(a.date).toLocaleDateString("es-CO", {
      day: "numeric",
      month: "short",
    });
    return day + ", " + a.date.slice(-5);
  }
}
