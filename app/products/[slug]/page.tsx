import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VeloProductPage from "@/components/VeloProductPage";
import { products } from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => products.map(p => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = products.find(product => product.slug === slug);
  return { title: `${p?.name ?? "Product"} | Ccentrik`, description: p?.intro };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = products.find(product => product.slug === slug);
  if (!p) notFound();
  return <VeloProductPage product={p} />;
}
