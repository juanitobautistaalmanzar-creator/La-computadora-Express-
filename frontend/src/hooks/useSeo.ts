import { useEffect } from "react";

interface SeoProps {
  title: string;
  description: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export function useSeo({
  title,
  description,
  keywords,
  ogTitle,
  ogDescription,
  ogImage,
  noIndex = false,
}: SeoProps) {
  useEffect(() => {
    // 1. Actualizar el título de la página
    document.title = title;

    // 2. Actualizar meta descripción
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", description);

    // 3. Actualizar meta keywords (opcional)
    if (keywords !== undefined) {
      let metaKey = document.querySelector('meta[name="keywords"]');
      if (!metaKey) {
        metaKey = document.createElement("meta");
        metaKey.setAttribute("name", "keywords");
        document.head.appendChild(metaKey);
      }
      metaKey.setAttribute("content", keywords);
    }

    // 4. Actualizar meta robots para indexación (noindex, nofollow en login/admin)
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (noIndex) {
      if (!metaRobots) {
        metaRobots = document.createElement("meta");
        metaRobots.setAttribute("name", "robots");
        document.head.appendChild(metaRobots);
      }
      metaRobots.setAttribute("content", "noindex, nofollow");
    } else if (metaRobots) {
      // Si existía pero la página actual debe indexarse, lo removemos o cambiamos a all
      metaRobots.setAttribute("content", "index, follow");
    }

    // 5. Actualizar Open Graph (OG) Title
    let metaOgTitle = document.querySelector('meta[property="og:title"]');
    if (!metaOgTitle) {
      metaOgTitle = document.createElement("meta");
      metaOgTitle.setAttribute("property", "og:title");
      document.head.appendChild(metaOgTitle);
    }
    metaOgTitle.setAttribute("content", ogTitle || title);

    // 6. Actualizar Open Graph (OG) Description
    let metaOgDesc = document.querySelector('meta[property="og:description"]');
    if (!metaOgDesc) {
      metaOgDesc = document.createElement("meta");
      metaOgDesc.setAttribute("property", "og:description");
      document.head.appendChild(metaOgDesc);
    }
    metaOgDesc.setAttribute("content", ogDescription || description);

    // 7. Actualizar Open Graph (OG) Image (opcional)
    if (ogImage !== undefined) {
      let metaOgImage = document.querySelector('meta[property="og:image"]');
      if (!metaOgImage) {
        metaOgImage = document.createElement("meta");
        metaOgImage.setAttribute("property", "og:image");
        document.head.appendChild(metaOgImage);
      }
      metaOgImage.setAttribute("content", ogImage);
    }
  }, [title, description, keywords, ogTitle, ogDescription, ogImage, noIndex]);
}
