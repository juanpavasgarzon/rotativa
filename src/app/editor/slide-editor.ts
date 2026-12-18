import { Component, Input, inject, output } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { InputTextModule } from "primeng/inputtext";
import { SelectModule } from "primeng/select";
import { TextareaModule } from "primeng/textarea";
import { Field } from "../common/ui/field/field";
import { Slide, arts, artFor, blank, kinds } from "../core/models";
import { Studio } from "../core/studio";

@Component({
  selector: "slide-editor",
  imports: [FormsModule, InputTextModule, SelectModule, TextareaModule, Field],
  template: `
    <div class="stack">
      <app-field label="Tipo de lámina">
        <p-select
          optionLabel="label"
          optionValue="value"
          [options]="options"
          [ngModel]="p.kind"
          (ngModelChange)="change($event)"
        />
      </app-field>
      <app-field label="Título">
        <input
          pInputText
          maxlength="140"
          [(ngModel)]="p.title"
          (ngModelChange)="changed.emit()"
        />
      </app-field>
      <app-field label="Segunda línea">
        <input
          pInputText
          maxlength="140"
          [(ngModel)]="p.sub"
          (ngModelChange)="changed.emit()"
        />
      </app-field>
      @if (p.kind === "cover") {
        <app-field label="Ilustración">
          <p-select
            optionLabel="label"
            optionValue="value"
            [options]="artOptions"
            [ngModel]="p.art ?? defaultArt()"
            (ngModelChange)="p.art = $event; changed.emit()"
          />
        </app-field>
      }
      @if (p.kind === "photo") {
        <app-field label="Imagen local" hint="PNG, JPEG o WebP, hasta 4,4 MB.">
          <input
            class="file"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            #photo
            (change)="upload(photo.files?.[0])"
          />
        </app-field>
      }
      <app-field [label]="p.kind === 'cover' ? 'Tema de portada' : 'Texto'">
        <textarea
          pTextarea
          maxlength="800"
          rows="4"
          [(ngModel)]="p.body"
          (ngModelChange)="changed.emit()"
        ></textarea>
      </app-field>
      @if (p.kind === "pair") {
        <app-field label="Segundo texto">
          <textarea
            pTextarea
            maxlength="800"
            rows="4"
            [(ngModel)]="p.extra"
            (ngModelChange)="changed.emit()"
          ></textarea>
        </app-field>
      }
      @if (p.items.length || p.kind === "steps") {
        <app-field
          [label]="p.kind === 'steps' ? 'Pasos' : 'Etiquetas'"
          [hint]="
            p.kind === 'steps'
              ? 'Uno por línea, máximo 8.'
              : 'Una por línea (' + p.items.length + ').'
          "
        >
          <textarea
            pTextarea
            rows="5"
            [ngModel]="p.items.join(nl)"
            (ngModelChange)="items($event)"
          ></textarea>
        </app-field>
      }
    </div>
  `,
})
export class SlideEditor {
  @Input({ required: true }) p!: Slide;
  @Input() number = 1;
  st = inject(Studio);
  changed = output<void>();
  nl = "\n";
  artOptions = arts.map((label, value) => ({ label, value }));

  defaultArt() {
    return artFor(this.number);
  }

  options = Object.entries(kinds).map(([value, label]) => ({ value, label }));

  change(kind: Slide["kind"]) {
    this.p.kind = kind;
    this.p.items = blank(kind).items;
    this.changed.emit();
  }

  items(value: string) {
    const limit = this.p.kind === "steps" ? 8 : this.p.items.length;
    this.p.items = value.split("\n").slice(0, limit);
    if (this.p.kind !== "steps") {
      while (this.p.items.length < blank(this.p.kind).items.length) {
        this.p.items.push("");
      }
    }
    this.changed.emit();
  }

  upload(file?: File) {
    if (!file) {
      return;
    }
    this.st.run(async () => {
      const allowed = ["image/jpeg", "image/webp", "image/png"];
      if (file.size > 4400000 || !allowed.includes(file.type)) {
        throw Error("Usa una imagen de hasta 4,4 MB.");
      }
      const image = await createImageBitmap(file);
      image.close();
      const reader = new FileReader();
      reader.onload = () => {
        this.p.image = String(reader.result);
        this.changed.emit();
      };
      reader.readAsDataURL(file);
    });
  }
}
