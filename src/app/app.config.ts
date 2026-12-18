import { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";
import { MessageService } from "primeng/api";
import { providePrimeNG } from "primeng/config";
import { routes } from "./app.routes";

const blue = {
  50: "#eef3ff",
  100: "#dde7ff",
  200: "#c1d3ff",
  300: "#98b5ff",
  400: "#6a8cff",
  500: "#3f63f0",
  600: "#174ae5",
  700: "#1038b4",
  800: "#122f8f",
  900: "#142a70",
  950: "#0d1a47",
};

const preset = definePreset(Aura, {
  primitive: {
    borderRadius: {
      none: "0",
      xs: "4px",
      sm: "6px",
      md: "8px",
      lg: "8px",
      xl: "8px",
    },
  },
  semantic: {
    primary: blue,
    formField: {
      paddingX: "0.75rem",
      paddingY: "0.5rem",
    },
    colorScheme: {
      light: {
        primary: {
          color: "{primary.600}",
          hoverColor: "{primary.700}",
          activeColor: "{primary.800}",
        },
      },
    },
  },
});

export const config: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    MessageService,
    providePrimeNG({
      license: PRIMEUI_LICENSE,
      overlayAppendTo: "body",
      theme: {
        preset,
        options: {
          darkModeSelector: ".dark-never",
          cssLayer: { name: "primeng", order: "primeng" },
        },
      },
    }),
  ],
};
