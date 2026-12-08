import type { Product } from "@/lib/products";
import DashboardPreview from "./DashboardPreview";

export default function ProductPreview({ product }: { product: Product }) {
  return <DashboardPreview name={product.name} slug={product.slug} />;
}
