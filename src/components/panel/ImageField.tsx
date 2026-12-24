import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/format";

export function useImageUpload(onUploaded: (urls: string[]) => void) {
  const [uploading, setUploading] = useState(false);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      onUploaded(await api.uploadFiles(Array.from(files)));
    } catch (error) {
      toast.error(errorMessage(error, "The image didn't upload. Please try again."));
    } finally {
      setUploading(false);
    }
  };
  return { uploading, upload };
}

/** One image: upload a file or paste a link. */
export function ImageField({ label, value, onChange, error, hint }: { label: string; value: string; onChange: (url: string) => void; error?: string; hint?: string }) {
  const id = useId();
  const file = useRef<HTMLInputElement>(null);
  const { uploading, upload } = useImageUpload(([url]) => onChange(url));
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {value && <img src={value} alt="" className="max-h-48 w-full rounded-md bg-muted object-contain" />}
      <div className="flex gap-2">
        <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Paste an image link" aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-note` : undefined} />
        <Button type="button" variant="outline" disabled={uploading} onClick={() => file.current?.click()}>
          {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />} {uploading ? "Uploading" : "Upload"}
        </Button>
        {value && <Button type="button" variant="ghost" onClick={() => onChange("")}>Remove</Button>}
      </div>
      <input ref={file} type="file" accept="image/*" className="hidden" aria-label={`Upload ${label.toLowerCase()}`} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      {(error || hint) && <p id={`${id}-note`} role={error ? "alert" : undefined} className={`text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}>{error || hint}</p>}
    </div>
  );
}
