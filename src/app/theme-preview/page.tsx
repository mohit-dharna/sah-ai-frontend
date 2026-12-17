import { notFound } from "next/navigation";
import { ThemePreviewClient } from "./ThemePreviewClient";

export default function ThemePreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <ThemePreviewClient />;
}
