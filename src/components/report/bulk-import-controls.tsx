"use client";

import { useRef, useState } from "react";
import { Download, Upload, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  downloadTemplate,
  parseFile,
  type ImportKind,
} from "@/lib/excel";
import type { BugInput, DeviceInput, TestResultInput } from "@/lib/validators";

type RowOf = {
  bugs: BugInput;
  tests: TestResultInput;
  devices: DeviceInput;
};

type Props<K extends ImportKind> = {
  kind: K;
  label: string;
  onImported: (rows: RowOf[K][]) => void;
};

export function BulkImportControls<K extends ImportKind>({ kind, label, onImported }: Props<K>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"none" | "template" | "upload">("none");
  const [feedback, setFeedback] = useState<{ tone: "ok" | "warn" | "error"; text: string } | null>(null);

  async function handleTemplate() {
    setBusy("template");
    try {
      await downloadTemplate(kind);
    } catch (err) {
      setFeedback({ tone: "error", text: `Could not generate template: ${(err as Error).message}` });
    } finally {
      setBusy("none");
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    setBusy("upload");
    setFeedback(null);
    try {
      const { rows, warnings } = await parseFile(kind, file);
      if (rows.length === 0) {
        setFeedback({ tone: "warn", text: "No data rows found in that file." });
        return;
      }
      onImported(rows as RowOf[K][]);
      if (warnings.length > 0) {
        const shown = warnings.slice(0, 3).join("; ");
        const more = warnings.length > 3 ? ` (+${warnings.length - 3} more)` : "";
        setFeedback({
          tone: "warn",
          text: `Imported ${rows.length} ${label} with ${warnings.length} warning(s): ${shown}${more}`,
        });
      } else {
        setFeedback({ tone: "ok", text: `Imported ${rows.length} ${label}.` });
      }
    } catch (err) {
      setFeedback({ tone: "error", text: `Import failed: ${(err as Error).message}` });
    } finally {
      setBusy("none");
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={handleTemplate} disabled={busy !== "none"}>
          {busy === "template" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Template
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={busy !== "none"}
        >
          {busy === "upload" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          Import Excel
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={handleFile}
        />
      </div>
      {feedback && (
        <p
          className={
            "max-w-[420px] text-right text-xs " +
            (feedback.tone === "ok"
              ? "text-emerald-600"
              : feedback.tone === "warn"
                ? "text-amber-600"
                : "text-rose-600")
          }
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
