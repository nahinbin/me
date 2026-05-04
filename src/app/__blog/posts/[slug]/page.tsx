import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/blog-store";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BlogPostPage(props: PageProps) {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-3xl p-6 md:p-10">
      <Link className="text-sm text-zinc-500 hover:underline" href="/">
        ← Back to all posts
      </Link>

      <article className="mt-4 space-y-4">
        <h1 className="text-3xl font-bold">{post.title}</h1>
        <p className="text-sm text-zinc-500">{new Date(post.createdAt).toLocaleString()}</p>
        {post.imageUrl ? (
          <Image
            src={post.imageUrl}
            alt={post.title}
            width={1200}
            height={630}
            className="h-auto w-full rounded-xl border border-zinc-200 dark:border-zinc-800"
          />
        ) : null}
        <p className="whitespace-pre-line leading-7 text-zinc-700 dark:text-zinc-200">
          {post.content}
        </p>
      </article>
    </main>
  );
}
