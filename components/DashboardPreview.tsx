"use client";

import { useEffect, useRef } from "react";
import VeloLogo from "./VeloLogo";


export default function DashboardPreview({ name = "Velo", slug = "recruitment-hr" }: { name?: string; slug?: string }) {
  const image = `/img/products/${slug === "sales-crm" ? "crm" : slug === "itsm" ? "itsm" : "velo"}-dashboard-generated.png`;
  const label = slug === "sales-crm" ? "Sales dashboard" : slug === "itsm" ? "Service dashboard" : "Recruitment dashboard";
  const dialog = useRef<HTMLDialogElement>(null);
  const previousOverflow = useRef("");

  useEffect(() => {
    const element = dialog.current;
    return () => {
      if (element?.open) document.body.style.overflow = previousOverflow.current;
    };
  }, []);

  function openPreview() {
    if (!dialog.current || dialog.current.open) return;
    previousOverflow.current = document.body.style.overflow;
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
  }

  return <>
    <figure className="product-dashboard-preview">
      <div className="velo-preview-surface">
        <button type="button" className="product-dashboard-image" onClick={openPreview} aria-label={`Enlarge the ${name} dashboard image`} aria-haspopup="dialog"><img src={image} width={1586} height={992} alt={`${name} ${label.toLowerCase()} concept with sample data.`} loading="lazy" /></button>

      </div>
      <figcaption><span>Product preview &middot; Sample data</span><button type="button" onClick={openPreview} aria-haspopup="dialog">Take a closer look</button></figcaption>
    </figure>
    <dialog ref={dialog} className="dashboard-lightbox" aria-label={`${name} product preview`} onClose={() => { document.body.style.overflow = previousOverflow.current; }} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="dashboard-lightbox-content">
        <div className="dashboard-lightbox-toolbar"><span className="velo-preview-caption">{slug === "recruitment-hr" ? <VeloLogo /> : <strong>{name}</strong>}<span>{label}</span></span><button type="button" onClick={() => dialog.current?.close()} aria-label="Close product preview" autoFocus>Close <span aria-hidden="true">&times;</span></button></div>
        <div className="dashboard-lightbox-image"><img src={image} width={1586} height={992} alt={`Enlarged ${name} ${label.toLowerCase()} concept with sample data.`} /></div>
      </div>
    </dialog>
  </>;
}
