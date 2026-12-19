import React, { useCallback, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Bug, Camera, Mail, Send, CheckCircle2, Loader2 } from "lucide-react";
import { submitBugReport } from "@/api/bugReport";

const MIN_CHARS = 12;

export default function BugReport() {
  const [submitted, setSubmitted] = useState(false);
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = useCallback(() => {
    setDescription("");
    setEmail("");
    setFileName(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName(null);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = description.trim();
    if (trimmed.length < MIN_CHARS) {
      setError(`Need at least ${MIN_CHARS} characters (currently ${trimmed.length}).`);
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("description", trimmed);
      const em = email.trim();
      if (em) fd.append("email", em);
      fd.append("pageUrl", typeof window !== "undefined" ? window.location.href : "");
      const file = fileInputRef.current?.files?.[0];
      if (file) fd.append("screenshot", file);

      const result = await submitBugReport(fd);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      resetForm();
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Card className="mx-auto mt-16 max-w-md gap-0 border-border py-0 shadow-lg">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <CheckCircle2 className="h-14 w-14 text-primary" />
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Thanks — we&apos;re on it.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We&apos;ll look into this and reach out if we need more details.
            </p>
          </div>
          <Button onClick={() => setSubmitted(false)} variant="outline">
            Close
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto mt-10 max-w-xl px-2">
      <Card className="gap-0 overflow-hidden border-border py-0 shadow-lg">
        <CardHeader className="border-b border-border bg-muted/40 space-y-1 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-background">
              <Bug className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-foreground">Report a bug</h1>
              <p className="text-xs text-muted-foreground">Short description + optional screenshot.</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={onSubmit} className="space-y-4">
            {error ? (
              <div
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="desc" className="text-sm font-medium text-foreground">
                What happened?{" "}
                <span className="font-normal text-muted-foreground">({MIN_CHARS}+ chars)</span>
              </Label>
              <Textarea
                id="desc"
                name="description"
                required
                minLength={MIN_CHARS}
                maxLength={4000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                placeholder="What broke, and what did you expect?"
                className="min-h-[120px] resize-y"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">
                Screenshot <span className="font-normal text-muted-foreground">· optional</span>
              </Label>
              <div className="group relative rounded-md border border-dashed border-border bg-muted/30 px-4 py-5 transition-colors hover:border-primary/40 hover:bg-muted/50">
                <input
                  ref={fileInputRef}
                  type="file"
                  name="screenshot"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                />
                <div className="pointer-events-none flex flex-col items-center gap-1.5 text-center">
                  <Camera className="h-5 w-5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {fileName ? fileName : "Upload · PNG, JPG, WebP, GIF · max 4 MB"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email <span className="font-normal text-muted-foreground">· optional</span>
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="For follow-up only"
                  maxLength={254}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" disabled={loading} onClick={resetForm}>
                Clear
              </Button>
              <Button type="submit" disabled={loading} className="gap-2 font-medium">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send report <Send className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
