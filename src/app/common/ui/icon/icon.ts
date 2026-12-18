import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { Plus } from "@primeicons/angular/plus";
import { Search } from "@primeicons/angular/search";
import { ArrowLeft } from "@primeicons/angular/arrow-left";
import { ArrowRight } from "@primeicons/angular/arrow-right";
import { ChevronLeft } from "@primeicons/angular/chevron-left";
import { ChevronRight } from "@primeicons/angular/chevron-right";
import { FilePdf } from "@primeicons/angular/file-pdf";
import { Download } from "@primeicons/angular/download";
import { Copy } from "@primeicons/angular/copy";
import { Refresh } from "@primeicons/angular/refresh";
import { Times } from "@primeicons/angular/times";
import { Pencil } from "@primeicons/angular/pencil";
import { Save } from "@primeicons/angular/save";
import { Trash } from "@primeicons/angular/trash";
import { Upload } from "@primeicons/angular/upload";
import { Bars } from "@primeicons/angular/bars";
import { List } from "@primeicons/angular/list";
import { Grid2 } from "@primeicons/angular/grid-2";
import { ObjectsColumn } from "@primeicons/angular/objects-column";
import { Palette } from "@primeicons/angular/palette";
import { Calendar } from "@primeicons/angular/calendar";
import { ExternalLink } from "@primeicons/angular/external-link";
import { Cog } from "@primeicons/angular/cog";
import { Check } from "@primeicons/angular/check";
import { MicrochipAi } from "@primeicons/angular/microchip-ai";
import { Spinner } from "@primeicons/angular/spinner";

export type IconName =
  | "plus"
  | "search"
  | "arrow-left"
  | "arrow-right"
  | "chevron-left"
  | "chevron-right"
  | "file-pdf"
  | "download"
  | "copy"
  | "refresh"
  | "times"
  | "pencil"
  | "save"
  | "trash"
  | "upload"
  | "bars"
  | "list"
  | "grid-2"
  | "objects-column"
  | "palette"
  | "calendar"
  | "external-link"
  | "cog"
  | "check"
  | "microchip-ai"
  | "spinner";

@Component({
  selector: "app-icon",
  imports: [
    Plus,
    Search,
    ArrowLeft,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    FilePdf,
    Download,
    Copy,
    Refresh,
    Times,
    Pencil,
    Save,
    Trash,
    Upload,
    Bars,
    List,
    Grid2,
    ObjectsColumn,
    Palette,
    Calendar,
    ExternalLink,
    Cog,
    Check,
    MicrochipAi,
    Spinner,
  ],
  templateUrl: "./icon.html",
  styleUrl: "./icon.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "aria-hidden": "true" },
})
export class Icon {
  readonly name = input.required<IconName>();
}
