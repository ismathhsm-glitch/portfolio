"use client";

import { useState, type ChangeEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AssetKind = "image" | "cv";

type AssetPickerProps = {
  kind: AssetKind;
  label: string;
  value: string;
  onUploaded: (url: string) => void;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1600;

function imageAsWebp(file: File): Promise<Blob> {
  return createImageBitmap(file).then((bitmap) => {
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");

    if (!context) {
      bitmap.close();
      throw new Error("Image processing is unavailable in this browser.");
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("The image could not be converted to WebP."))),
        "image/webp",
        0.84,
      );
    });
  });
}

function isPdf(file: File): Promise<boolean> {
  return file.slice(0, 5).arrayBuffer().then((buffer) => {
    return new TextDecoder().decode(buffer) === "%PDF-";
  });
}

export default function AssetPicker({ kind, label, value, onUploaded }: AssetPickerProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setMessage("");
    setIsError(false);

    if (file.size > MAX_FILE_SIZE) {
      setIsError(true);
      setMessage("Choose a file smaller than 10 MB.");
      input.value = "";
      return;
    }

    if (kind === "image" && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setIsError(true);
      setMessage("Choose a JPG, PNG, or WebP image.");
      input.value = "";
      return;
    }

    if (kind === "cv" && (file.type !== "application/pdf" || !(await isPdf(file)))) {
      setIsError(true);
      setMessage("Choose a valid PDF document.");
      input.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const body = kind === "image" ? await imageAsWebp(file) : file;
      const contentType = kind === "image" ? "image/webp" : "application/pdf";
      const extension = kind === "image" ? "webp" : "pdf";
      const path = `${kind}/${crypto.randomUUID()}.${extension}`;
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.storage.from("portfolio").upload(path, body, {
        contentType,
        cacheControl: "3600",
        upsert: false,
      });

      if (error) throw new Error(error.message);

      const { data } = supabase.storage.from("portfolio").getPublicUrl(path);
      onUploaded(data.publicUrl);
      setMessage("Upload complete. Save the form to publish this file.");
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      input.value = "";
    }
  }

  return (
    <div className="asset-picker">
      <div className="asset-picker__control">
        <label className="asset-picker__button">
          {isUploading ? "Uploading..." : label}
          <input
            type="file"
            accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "application/pdf,.pdf"}
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </label>
        {value && (
          <button className="text-button" type="button" onClick={() => onUploaded("")}>
            Remove current file
          </button>
        )}
      </div>
      {kind === "image" && value && (
        <div
          className="asset-preview"
          role="img"
          aria-label={`${label} preview`}
          style={{ backgroundImage: `url("${value.replaceAll('"', "%22")}")` }}
        />
      )}
      {kind === "cv" && value && <p className="asset-current">Current PDF is attached.</p>}
      {message && (
        <p className="field-note" data-tone={isError ? "error" : "success"} role="status" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );
}
