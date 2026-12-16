import type { MetadataRoute } from "next";
import { person } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: person.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${person.url}/cv`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  ];
}
