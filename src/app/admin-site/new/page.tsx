"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function NewPostPage() {
  const [status, setStatus] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setStatus("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const response = await fetch("/api/admin/posts", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setStatus(payload?.error ?? "Error");
      setIsSaving(false);
      return;
    }

    setStatus("Saved");
    form.reset();
    setIsSaving(false);
  }

  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-6 py-12 md:px-10 md:py-16">
      <div className="mb-7 flex items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-100 md:text-4xl">New</h1>
        <Link className="text-sm text-zinc-400 hover:text-zinc-200" href="/">
          ←
        </Link>
      </div>

      <form className="space-y-4" onSubmit={onSubmit}>
        <label className="block">
          <span className="mb-1.5 block text-sm text-zinc-300">Title</span>
          <input
            name="title"
            required
            className="w-full rounded-lg border border-zinc-700 bg-transparent px-3 py-2.5 text-zinc-100 outline-none focus:border-zinc-500"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm text-zinc-300">Slug</span>
          <input
            name="slug"
            className="w-full rounded-lg border border-zinc-700 bg-transparent px-3 py-2.5 text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-zinc-500"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm text-zinc-300">Excerpt</span>
          <textarea
            name="excerpt"
            required
            rows={2}
            className="w-full rounded-lg border border-zinc-700 bg-transparent px-3 py-2.5 text-zinc-100 outline-none focus:border-zinc-500"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm text-zinc-300">Content</span>
          <textarea
            name="content"
            required
            rows={9}
            className="w-full rounded-lg border border-zinc-700 bg-transparent px-3 py-2.5 text-zinc-100 outline-none focus:border-zinc-500"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm text-zinc-300">Image</span>
          <input
            name="image"
            type="file"
            accept="image/*"
            className="w-full rounded-lg border border-zinc-700 bg-transparent px-3 py-2.5 text-sm text-zinc-300"
          />
        </label>

        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-100 hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "..." : "Save"}
          </button>

          {status ? (
            <p className="text-sm text-zinc-400" role="status">
              {status}
            </p>
          ) : null}
        </div>
      </form>
    </main>
  );
}
