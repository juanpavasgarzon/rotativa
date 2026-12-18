import { Component, computed, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { DatePickerModule } from "primeng/datepicker";
import { InputNumberModule } from "primeng/inputnumber";
import { InputTextModule } from "primeng/inputtext";
import { SelectModule } from "primeng/select";
import { MessageModule } from "primeng/message";
import { StepperModule } from "primeng/stepper";
import { TextareaModule } from "primeng/textarea";
import { ActionButton } from "../common/ui/action-button/action-button";
import { Field } from "../common/ui/field/field";
import { Api } from "../core/api";
import { download } from "../core/download";
import { Icon } from "../common/ui/icon/icon";
import { PageHeader } from "../common/ui/page-header/page-header";
import { Article, blank, pad, validate } from "../core/models";
import { Studio } from "../core/studio";
import { pdf } from "../preview/export";
import { Sheet } from "../preview/sheet";
import { Assistant } from "./assistant";
import { SlideEditor } from "./slide-editor";

const two = (n: number) => String(n).padStart(2, "0");

@Component({
  selector: "editor-view",
  templateUrl: "editor.html",
  imports: [
    FormsModule,
    RouterLink,
    DatePickerModule,
    InputNumberModule,
    InputTextModule,
    SelectModule,
    MessageModule,
    StepperModule,
    TextareaModule,
    ActionButton,
    Field,
    Icon,
    PageHeader,
    Sheet,
    Assistant,
    SlideEditor,
  ],
})
export class Editor {
  st = inject(Studio);
  api = inject(Api);
  steps = [
    { value: "articulo", label: "Datos" },
    { value: "laminas", label: "Láminas" },
    { value: "publicacion", label: "Publicación" },
    { value: "revision", label: "Revisión" },
  ];
  statuses = [
    "Borrador",
    "Listo",
    "Planificado",
    "Programado",
    "Publicado",
    "Archivado",
  ];

  private options: { label: string; value: number }[] = [];

  step = computed(() => {
    const found = this.steps.findIndex(
      (x) => x.value === this.st.params()["paso"],
    );
    return Math.max(found, 0);
  });

  index = computed(() => {
    const last = (this.st.current()?.slides.length ?? 1) - 1;
    const wanted = Number(this.st.params()["lamina"]) || 0;
    return Math.min(Math.max(wanted, 0), last);
  });

  when = computed(() => {
    const date = this.st.current()?.date;
    return date ? new Date(date) : null;
  });

  pad = pad;

  goStep(n: number | undefined) {
    const target = this.steps[(n ?? 1) - 1];
    this.st.set({ paso: target.value === "articulo" ? null : target.value });
  }

  issue(a: Article) {
    try {
      validate({ ...a, status: "Listo" }, this.st.style(a.seriesId));
      return "";
    } catch (e) {
      return e instanceof Error ? e.message : "Revisa el artículo.";
    }
  }

  show(i: number) {
    this.st.set({ lamina: i || null });
  }

  slideOptions(count: number) {
    if (this.options.length !== count) {
      this.options = Array.from({ length: count }, (_, i) => ({
        label: "Lámina " + (i + 1),
        value: i,
      }));
    }
    return this.options;
  }

  revision(a: Article) {
    return JSON.stringify([
      a.slides[this.index()],
      a.title,
      a.topic,
      a.number,
      a.slides.length,
    ]);
  }

  setWhen(a: Article, value: Date | null) {
    if (!value) {
      a.date = "";
    } else {
      const day =
        value.getFullYear() +
        "-" +
        two(value.getMonth() + 1) +
        "-" +
        two(value.getDate());
      a.date =
        day + "T" + two(value.getHours()) + ":" + two(value.getMinutes());
    }
    this.mark();
  }

  changeSeries(a: Article, id: number) {
    a.number = this.st.next(id);
    this.mark();
  }

  save(a: Article) {
    this.st.run(async () => {
      await this.st.save({ ...a, status: "Borrador" });
      a.status = "Borrador";
      this.st.notify("Borrador guardado");
      await this.st.go("/biblioteca", { serie: a.seriesId });
    }, "guardar");
  }

  mark() {
    this.st.touch();
  }

  add(a: Article, duplicate = false) {
    const index = this.index();
    const slide = duplicate ? structuredClone(a.slides[index]) : blank();
    a.slides.splice(index + 1, 0, slide);
    this.show(index + 1);
    this.mark();
  }

  async remove(a: Article) {
    const ok = await this.st.ask(
      "Quitar lámina",
      "La lámina se elimina del borrador. Puedes volver a agregarla, pero perderás su contenido.",
      "Quitar lámina",
      "Cancelar",
      true,
    );
    if (!ok) {
      return;
    }
    const index = this.index();
    a.slides.splice(index, 1);
    this.show(Math.max(0, index - 1));
    this.mark();
  }

  copy(a: Article) {
    this.st.run(async () => {
      await navigator.clipboard.writeText(a.post);
      this.st.notify("Texto copiado");
    }, "copiar");
  }

  export(a: Article, bundle = false) {
    this.st.run(
      async () => {
        const style = this.st.style(a.seriesId);
        if (bundle) {
          validate({ ...a, status: "Listo" }, style);
        }
        const blob = await pdf(a, style);
        if (!bundle) {
          download((a.title || "Borrador") + ".pdf", blob);
          return;
        }
        if (a.status === "Borrador") {
          a.status = "Listo";
        }
        await this.st.save(a);
        const { folder } = await this.api.exportPdf(a.id, blob);
        this.st.notify(
          "PDF y texto guardados en " +
            folder.slice(folder.indexOf("content/")),
        );
        await this.st.go("/biblioteca", { serie: a.seriesId });
      },
      bundle ? "finalizar" : "descargar",
    );
  }
}
