import React, { useState, useRef } from "react";
import { Bug, Camera, Mail, X, FileWarning, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitBugReport } from "@/api/bugReport";
import { cn } from "@/lib/utils";

const MIN_DESC_CHARS = 12;
const MAX_DESC_CHARS = 4000;
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type BugReportDialogProps = {
  /** Round icon vs full-width labeled trigger */
  trigger?: "icon" | "labeled";
  /**
   * Shorthand: `false` = full “Report a bug” button (`trigger="labeled"`).
   * `true` = icon-only (`trigger="icon"`). When omitted, `trigger` is used.
   */
  concise?: boolean;
  /** Extra classes on the trigger button (layout, theme) */
  triggerClassName?: string;
};

/**
 * Modal bug report — same flow as roule-payments /api/bug-report (Firebase uid attached in submitBugReport).
 */
export function BugReportDialog({
  trigger = "icon",
  concise,
  triggerClassName,
}: BugReportDialogProps) {
  const resolvedTrigger: "icon" | "labeled" =
    concise === false ? "labeled" : concise === true ? "icon" : trigger;
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetFeedback = () => {
    setSubmitError(null);
    setSuccess(false);
    setFileError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setFileError("Please choose a PNG, JPG, WebP, or GIF image.");
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFileError("That file is too large. Max size is 4 MB.");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const clearFile = () => {
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSuccess(false);

    const trimmed = description.trim();
    if (trimmed.length < MIN_DESC_CHARS) {
      setSubmitError(`Need at least ${MIN_DESC_CHARS} characters (currently ${trimmed.length}).`);
      return;
    }

    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append("description", trimmed);
      const em = email.trim();
      if (em) fd.append("email", em);
      fd.append("pageUrl", typeof window !== "undefined" ? window.location.href : "");
      if (file) fd.append("screenshot", file);

      const result = await submitBugReport(fd);
      if (!result.ok) {
        setSubmitError(result.message);
        return;
      }

      setSuccess(true);
      setDescription("");
      setEmail("");
      clearFile();
    } catch {
      setSubmitError(
        "We couldn’t send your report. Check your connection and try again in a moment.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) {
          resetFeedback();
          setIsUploading(false);
          setDescription("");
          setEmail("");
          clearFile();
        }
      }}
    >
      <DialogTrigger asChild>
        {resolvedTrigger === "icon" ? (
          <Button
            type="button"
            size="icon"
            variant="outline"
            className={cn(
              "touch-manipulation border border-border bg-card shadow-sm backdrop-blur-sm transition-all hover:border-primary/40 hover:bg-accent/30 hover:shadow-md active:scale-[0.97]",
              "h-10 w-10 rounded-xl",
              triggerClassName,
            )}
            aria-label="Report a bug"
          >
            <Bug className="h-4 w-4 text-foreground" />
          </Button>
        ) : (
          <Button type="button" variant="outline" className={cn("gap-2 font-medium", triggerClassName)}>
            <Bug className="h-4 w-4" />
            Report a bug
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-h-[min(90dvh,720px)] gap-0 overflow-y-auto border-border bg-card p-0 text-card-foreground shadow-lg sm:max-w-md">
        <DialogHeader className="space-y-1 border-b border-border bg-muted/40 px-6 py-4 pr-14 text-left">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-background">
              <Bug className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-base font-semibold tracking-tight text-foreground">
                Report a bug
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Short description + optional screenshot.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6 pt-4">
          {submitError ? (
            <div
              role="alert"
              className="flex gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <FileWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{submitError}</span>
            </div>
          ) : null}

          {success ? (
            <div
              role="status"
              className="flex gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span>
                Thanks — we&apos;re on it. We&apos;ll get in touch if we need anything else.
              </span>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="bug-report-desc" className="text-sm font-medium text-foreground">
              What happened?{" "}
              <span className="font-normal text-muted-foreground">({MIN_DESC_CHARS}+ chars)</span>
            </Label>
            <Textarea
              id="bug-report-desc"
              required
              minLength={MIN_DESC_CHARS}
              maxLength={MAX_DESC_CHARS}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setSubmitError(null);
                setSuccess(false);
              }}
              disabled={isUploading}
              className="min-h-[96px] resize-y"
              placeholder="What broke, and what did you expect?"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">
              Screenshot <span className="font-normal text-muted-foreground">· optional</span>
            </Label>

            {!preview ? (
              <div className="group relative flex flex-col items-center rounded-md border border-dashed border-border bg-muted/30 px-4 py-5 transition-colors hover:border-primary/40 hover:bg-muted/50">
                <Camera className="mb-1.5 h-5 w-5 text-muted-foreground" />
                <span className="text-center text-xs text-muted-foreground">
                  Upload · PNG, JPG, WebP, GIF · max 4&nbsp;MB
                </span>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  disabled={isUploading}
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-md border border-border bg-muted">
                <img src={preview} alt="" className="h-28 w-full object-contain" />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={clearFile}
                  className="absolute right-2 top-2 h-8 w-8 shadow-sm"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            {fileError ? (
              <p role="alert" className="flex items-center gap-1 text-xs text-destructive">
                <FileWarning className="h-3.5 w-3.5 shrink-0" aria-hidden /> {fileError}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="bug-report-email" className="text-sm font-medium text-foreground">
              Email <span className="font-normal text-muted-foreground">· optional</span>
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="bug-report-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubmitError(null);
                  setSuccess(false);
                }}
                disabled={isUploading}
                maxLength={254}
                className="pl-9"
                placeholder="For follow-up only"
              />
            </div>
          </div>

          <Button disabled={isUploading} type="submit" className="w-full font-medium">
            {isUploading ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Sending…
              </span>
            ) : (
              "Send report"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
