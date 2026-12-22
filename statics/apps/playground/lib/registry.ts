import categoriesData from "@statics/registry/categories.json" with { type: "json" };
import { registryMetadata } from "./registry.generated";

export interface ComponentCompatibility {
  framework: string[];
  rendering: ("client" | "server")[];
  renderer: string[];
  styling: string[];
  animation: string[];
}

export interface ComponentDependencies {
  production: string[];
  dev: string[];
}

export interface ComponentFile {
  path: string;
  type: "component" | "style" | "shader" | "asset" | "helper";
}

export interface ComponentPreview {
  type: "component" | "iframe";
}

export interface ComponentCatalogue {
  preview?: string | null;
}

export interface ComponentMetadata {
  $schema?: string;
  name: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  version: string;
  compatibility: ComponentCompatibility;
  dependencies: ComponentDependencies;
  files: ComponentFile[];
  preview: ComponentPreview;
  catalogue?: ComponentCatalogue;
  downloadable?: boolean;
}

export interface CategoryInfo {
  id: string;
  name: string;
}

export const CATEGORIES: CategoryInfo[] = categoriesData as CategoryInfo[];

export function getAllComponents(): ComponentMetadata[] {
  return registryMetadata;
}

export function getComponentBySlug(slug: string): ComponentMetadata | undefined {
  return registryMetadata.find((comp) => comp.slug === slug);
}

export function getCategoriesWithComponents(): {
  category: CategoryInfo;
  components: ComponentMetadata[];
}[] {
  return CATEGORIES.map((category) => {
    const components = registryMetadata.filter(
      (comp) => comp.category === category.id
    );
    return {
      category,
      components,
    };
  });
}

