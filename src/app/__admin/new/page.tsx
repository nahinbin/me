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
      setStatus(payload?.error ?? "Failed to create the post.");
      setIsSaving(false);
      return;
    }

    setStatus("Post created successfully.");
    form.reset();
    setIsSaving(false);
  }

  return (
    <main className="mx-auto w-full max-w-3xl p-6 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Create a new post</h1>
        <Link className="text-sm text-zinc-500 hover:underline" href="/">
          Back to admin
        </Link>
      </div>

      <form className="space-y-4" onSubmit={onSubmit}>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Title</span>
          <input
            name="title"
            required
            className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Slug (optional)</span>
          <input
            name="slug"
            placeholder="my-new-post"
            className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Excerpt</span>
          <textarea
            name="excerpt"
            required
            rows={2}
            className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Content</span>
          <textarea
            name="content"
            required
            rows={8}
            className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-700"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Image (optional)</span>
          <input
            name="image"
            type="file"
            accept="image/*"
            className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
          />
        </label>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {isSaving ? "Saving..." : "Publish post"}
        </button>

        {status ? <p className="text-sm text-zinc-600 dark:text-zinc-300">{status}</p> : null}
      </form>
    </main>
  );
}
