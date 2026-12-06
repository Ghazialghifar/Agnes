"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Toast notifications. Use `toast` from "sonner" to trigger. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: "rounded-xl border border-border font-sans",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
