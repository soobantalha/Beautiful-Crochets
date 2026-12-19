"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { uploadToCloudinary } from "@/lib/cloudinary/client";
import { STATIC_GALLERY_IMAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/primitives";

interface UploadProgressItem {
  id: string;
  name: string;
  progress: number;
}

function SortableThumbnail({
  url,
  index,
  onRemove,
}: {
  url: string;
  index: number;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: url });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative aspect-square overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)] shadow-sm",
        isDragging && "z-20 opacity-80 ring-2 ring-[#C08457]"
      )}
    >
      <Image src={url} alt={`Uploaded ${index + 1}`} fill className="object-cover" />

      {index === 0 && (
        <span className="absolute left-2 top-2 rounded-full bg-[#2A211B]/85 px-2 py-0.5 text-[10px] font-medium text-[#FAF6F0]">
          Cover
        </span>
      )}

      <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface)]/90 text-[var(--text)] shadow-sm cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove image"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B23A3A] text-white shadow-sm hover:bg-[#922B2B] cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function ImageUploader({
  value,
  onChange,
  multiple = true,
  folder = "products",
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  folder?: string;
}) {
  const { getIdToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState<UploadProgressItem[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) {
      toast.error("Please select valid image files.");
      return;
    }

    const targets = multiple ? files : [files[0]];
    const batchItems: UploadProgressItem[] = targets.map((f) => ({
      id: `${f.name}-${Math.random().toString(36).slice(2)}`,
      name: f.name,
      progress: 0,
    }));

    setUploading((prev) => [...prev, ...batchItems]);

    const uploadedUrls: string[] = [];

    for (let i = 0; i < targets.length; i++) {
      const file = targets[i];
      const item = batchItems[i];
      try {
        const res = await uploadToCloudinary(file, {
          folder,
          onProgress: (pct) => {
            setUploading((prev) =>
              prev.map((u) => (u.id === item.id ? { ...u, progress: pct } : u))
            );
          },
        });
        uploadedUrls.push(res.secure_url);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : `Failed to upload ${file.name}`
        );
      } finally {
        setUploading((prev) => prev.filter((u) => u.id !== item.id));
      }
    }

    if (uploadedUrls.length > 0) {
      if (multiple) {
        onChange([...value, ...uploadedUrls]);
      } else {
        onChange([uploadedUrls[0]]);
      }
      toast.success(
        `Uploaded ${uploadedUrls.length} ${
          uploadedUrls.length === 1 ? "image" : "images"
        } to Cloudinary.`
      );
    }
  };

  const handleRemove = async (urlToRemove: string) => {
    onChange(value.filter((u) => u !== urlToRemove));
    if (urlToRemove.includes("res.cloudinary.com")) {
      try {
        const token = await getIdToken();
        if (token) {
          await fetch("/api/admin/cloudinary/delete", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ url: urlToRemove }),
          });
        }
      } catch {
        // Optional cleanup — ignore silently
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = value.indexOf(String(active.id));
    const newIdx = value.indexOf(String(over.id));
    if (oldIdx !== -1 && newIdx !== -1) {
      onChange(arrayMove(value, oldIdx, newIdx));
    }
  };

  const toggleGalleryImage = (url: string) => {
    if (multiple) {
      if (value.includes(url)) {
        onChange(value.filter((u) => u !== url));
      } else {
        onChange([...value, url]);
      }
    } else {
      onChange([url]);
    }
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="upload">
        <TabsList>
          <TabsTrigger value="upload">Upload to Cloudinary</TabsTrigger>
          <TabsTrigger value="gallery">Choose from Gallery</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="mt-3 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-all cursor-pointer",
              dragOver
                ? "border-[#C08457] bg-[#C08457]/10"
                : "border-[var(--border-warm)] bg-[var(--bg)]/50 hover:border-[var(--primary)]"
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple={multiple}
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/35 text-[var(--primary)]">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-medium">
              Drag & drop photos here, or{" "}
              <span className="text-[var(--primary)] underline">browse</span>
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {multiple
                ? "Upload multiple PNG, JPG, or WebP photos. Auto-compressed on Cloudinary."
                : "Upload a single cover image. Auto-compressed on Cloudinary."}
            </p>
          </div>

          {/* Active per-file progress bars */}
          {uploading.length > 0 && (
            <div className="space-y-2">
              {uploading.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-3"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="flex items-center gap-2 font-medium truncate">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--primary)]" />
                      {item.name}
                    </span>
                    <span>{item.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--accent)]/25">
                    <div
                      className="h-full bg-[#C08457] transition-all duration-200"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="gallery" className="mt-3">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 max-h-64 overflow-y-auto rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/40 p-3">
            {STATIC_GALLERY_IMAGES.map((item) => {
              const selected = value.includes(item.url);
              return (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => toggleGalleryImage(item.url)}
                  className={cn(
                    "group relative aspect-square overflow-hidden rounded-xl border-2 transition-all cursor-pointer",
                    selected
                      ? "border-[#C08457] ring-2 ring-[#C08457]/30"
                      : "border-transparent hover:border-[var(--border-warm)]"
                  )}
                  title={item.label}
                >
                  <Image
                    src={item.url}
                    alt={item.label}
                    fill
                    className="object-cover"
                  />
                  {selected && (
                    <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#C08457] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Thumbnail Grid with Drag-to-Reorder */}
      {value.length > 0 ? (
        <div>
          <p className="mb-2 text-xs text-[var(--muted)] flex items-center gap-1.5">
            <ImagePlus className="h-3.5 w-3.5" />
            {multiple
              ? "Drag thumbnails to reorder. First image is the primary cover."
              : "Selected category image."}
          </p>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={value} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {value.map((url, idx) => (
                  <SortableThumbnail
                    key={url}
                    url={url}
                    index={idx}
                    onRemove={() => handleRemove(url)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      ) : (
        <p className="text-xs text-[var(--muted)]">
          No images selected yet. Upload photos or pick from the static studio
          gallery.
        </p>
      )}
    </div>
  );
}
