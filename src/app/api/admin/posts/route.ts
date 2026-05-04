import { NextResponse } from "next/server";
import { createPost, saveImageFromFile } from "@/lib/blog-store";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const title = String(formData.get("title") ?? "");
    const slug = String(formData.get("slug") ?? "");
    const excerpt = String(formData.get("excerpt") ?? "");
    const content = String(formData.get("content") ?? "");
    const imageInput = formData.get("image");

    const imageFile = imageInput instanceof File ? imageInput : null;
    const imageUrl = imageFile ? await saveImageFromFile(imageFile) : undefined;

    const post = await createPost({
      title,
      slug,
      excerpt,
      content,
      imageUrl,
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected error while creating post.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
