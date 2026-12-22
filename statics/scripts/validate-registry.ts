import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { generateCatalogueMarkdown } from "./generate-catalogue";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const SCHEMA_PATH = path.join(ROOT_DIR, "schemas", "component.schema.json");
const CATEGORIES_PATH = path.join(ROOT_DIR, "registry", "categories.json");
const REGISTRY_COMPONENTS_DIR = path.join(ROOT_DIR, "registry", "components");
const REGISTRY_PKG_PATH = path.join(ROOT_DIR, "registry", "package.json");
const CATALOGUE_PATH = path.join(ROOT_DIR, "catalogue", "catalogue.md");

const SECRET_PATTERNS = [
  /sk-[a-zA-Z0-9_-]{10,}/,
  /ghp_[a-zA-Z0-9]{15,}/,
  /AKIA[0-9A-Z]{16}/,
  /password\s*=\s*['"]?[^\s'"]+/i,
  /token\s*=\s*['"]?[^\s'"]+/i,
];

export interface ValidationError {
  file: string;
  message: string;
}

export function validateRegistry(): ValidationError[] {
  const errors: ValidationError[] = [];

  // Initialize Ajv validator
  const ajv = new Ajv2020({ allErrors: true });
  addFormats(ajv);

  if (!fs.existsSync(SCHEMA_PATH)) {
    return [{ file: SCHEMA_PATH, message: "Schema file not found" }];
  }

  const schemaJson = JSON.parse(fs.readFileSync(SCHEMA_PATH, "utf-8"));
  const validateSchema = ajv.compile(schemaJson);

  // Load categories
  if (!fs.existsSync(CATEGORIES_PATH)) {
    return [{ file: CATEGORIES_PATH, message: "categories.json not found" }];
  }
  const categoriesList: { id: string; name: string }[] = JSON.parse(
    fs.readFileSync(CATEGORIES_PATH, "utf-8")
  );
  const validCategoryIds = new Set(categoriesList.map((c) => c.id));

  // Load registry package.json
  if (!fs.existsSync(REGISTRY_PKG_PATH)) {
    return [{ file: REGISTRY_PKG_PATH, message: "registry/package.json not found" }];
  }
  const registryPkg = JSON.parse(fs.readFileSync(REGISTRY_PKG_PATH, "utf-8"));
  const allRegistryDeps = new Set<string>([
    ...Object.keys(registryPkg.dependencies || {}),
    ...Object.keys(registryPkg.peerDependencies || {}),
    ...Object.keys(registryPkg.devDependencies || {}),
  ]);

  const seenSlugs = new Set<string>();
  const unionDeclaredDeps = new Set<string>();

  if (!fs.existsSync(REGISTRY_COMPONENTS_DIR)) {
    return [{ file: REGISTRY_COMPONENTS_DIR, message: "registry/components directory not found" }];
  }

  const catDirents = fs.readdirSync(REGISTRY_COMPONENTS_DIR, { withFileTypes: true });

  for (const catDirent of catDirents) {
    if (!catDirent.isDirectory()) continue;
    const catName = catDirent.name;
    const catDir = path.join(REGISTRY_COMPONENTS_DIR, catName);
    const compDirents = fs.readdirSync(catDir, { withFileTypes: true });

    for (const compDirent of compDirents) {
      if (!compDirent.isDirectory()) continue;
      const compName = compDirent.name;
      const compDir = path.join(catDir, compName);
      const registryJsonPath = path.join(compDir, "registry.json");

      if (!fs.existsSync(registryJsonPath)) {
        errors.push({
          file: compDir,
          message: "Missing registry.json in component folder",
        });
        continue;
      }

      let metadata: any;
      try {
        metadata = JSON.parse(fs.readFileSync(registryJsonPath, "utf-8"));
      } catch (err: any) {
        errors.push({
          file: registryJsonPath,
          message: `Malformed JSON: ${err.message}`,
        });
        continue;
      }

      // Rule 1: Schema validation
      const valid = validateSchema(metadata);
      if (!valid && validateSchema.errors) {
        for (const err of validateSchema.errors) {
          errors.push({
            file: registryJsonPath,
            message: `Schema violation at '${err.instancePath || "/"}': ${err.message}`,
          });
        }
      }

      // Rule 2: Unique slug & slug/name matches folder name
      if (metadata.slug) {
        if (seenSlugs.has(metadata.slug)) {
          errors.push({
            file: registryJsonPath,
            message: `Duplicate slug '${metadata.slug}' found in registry`,
          });
        } else {
          seenSlugs.add(metadata.slug);
        }

        if (metadata.slug !== compName) {
          errors.push({
            file: registryJsonPath,
            message: `slug '${metadata.slug}' does not match directory name '${compName}'`,
          });
        }
      }

      if (metadata.name && metadata.name !== compName) {
        errors.push({
          file: registryJsonPath,
          message: `name '${metadata.name}' does not match directory name '${compName}'`,
        });
      }

      // Rule 3: Category matches parent folder and categories.json
      if (metadata.category !== catName) {
        errors.push({
          file: registryJsonPath,
          message: `category '${metadata.category}' does not match parent folder '${catName}'`,
        });
      }

      if (!validCategoryIds.has(metadata.category)) {
        errors.push({
          file: registryJsonPath,
          message: `category '${metadata.category}' is not listed in registry/categories.json`,
        });
      }

      // Rule 4: component.tsx exists, and all files[] exist on disk
      const componentTsxPath = path.join(compDir, "component.tsx");
      if (!fs.existsSync(componentTsxPath)) {
        errors.push({
          file: compDir,
          message: "Required file 'component.tsx' is missing",
        });
      }

      if (Array.isArray(metadata.files)) {
        for (const fileItem of metadata.files) {
          if (!fileItem.path) continue;
          const diskPath = path.join(compDir, fileItem.path);
          if (!fs.existsSync(diskPath)) {
            errors.push({
              file: registryJsonPath,
              message: `Declared file '${fileItem.path}' in files[] does not exist on disk`,
            });
          }
        }
      }

      // Rule 5: Declared dependencies in registry/package.json
      if (metadata.dependencies) {
        const prodDeps = Array.isArray(metadata.dependencies.production)
          ? metadata.dependencies.production
          : [];
        const devDeps = Array.isArray(metadata.dependencies.dev)
          ? metadata.dependencies.dev
          : [];

        for (const dep of prodDeps) {
          unionDeclaredDeps.add(dep);
          if (!allRegistryDeps.has(dep)) {
            errors.push({
              file: registryJsonPath,
              message: `Declared production dependency '${dep}' is missing from registry/package.json`,
            });
          }
        }

        for (const dep of devDeps) {
          unionDeclaredDeps.add(dep);
          if (!allRegistryDeps.has(dep)) {
            errors.push({
              file: registryJsonPath,
              message: `Declared dev dependency '${dep}' is missing from registry/package.json`,
            });
          }
        }
      }

      // Rule 6: Client/Server rendering directive checks
      if (fs.existsSync(componentTsxPath)) {
        const componentContent = fs.readFileSync(componentTsxPath, "utf-8");
        const hasUseClient =
          componentContent.includes('"use client"') ||
          componentContent.includes("'use client'");

        const renderingTypes: string[] = metadata.compatibility?.rendering || [];

        if (renderingTypes.includes("server") && hasUseClient) {
          errors.push({
            file: componentTsxPath,
            message: "rendering: ['server'] declared, but component.tsx contains 'use client' directive",
          });
        }

        if (renderingTypes.includes("client") && !hasUseClient) {
          errors.push({
            file: componentTsxPath,
            message: "rendering: ['client'] declared, but component.tsx is missing 'use client' directive",
          });
        }
      }

      // Rule 7: Components must not import from other components or apps/
      const compFiles = fs.readdirSync(compDir, { recursive: true }) as string[];
      for (const relFile of compFiles) {
        const fullFilePath = path.join(compDir, relFile);
        if (!fs.statSync(fullFilePath).isFile()) continue;
        if (!/\.(tsx?|jsx?|css)$/.test(relFile)) continue;

        const content = fs.readFileSync(fullFilePath, "utf-8");
        const importRegex =
          /(?:import\s+(?:[^'"]*from\s+)?['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|@import\s+['"]([^'"]+)['"])/g;
        let match;
        while ((match = importRegex.exec(content)) !== null) {
          const importTarget = match[1] || match[2] || match[3];
          if (!importTarget) continue;

          // Check if import reaches into apps
          if (
            importTarget.startsWith("apps/") ||
            importTarget.includes("/apps/") ||
            importTarget.includes("@statics/playground")
          ) {
            errors.push({
              file: fullFilePath,
              message: `Forbidden import from apps/: '${importTarget}'`,
            });
          }

          // Check if import reaches into other components
          if (
            importTarget.startsWith("@statics/registry/components/") &&
            !importTarget.startsWith(`@statics/registry/components/${catName}/${compName}`)
          ) {
            errors.push({
              file: fullFilePath,
              message: `Forbidden cross-component import: '${importTarget}'`,
            });
          }

          if (importTarget.startsWith("../")) {
            const resolvedPath = path.resolve(path.dirname(fullFilePath), importTarget);
            const relToCompDir = path.relative(compDir, resolvedPath);
            if (relToCompDir.startsWith("..")) {
              errors.push({
                file: fullFilePath,
                message: `Forbidden import escaping component directory: '${importTarget}'`,
              });
            }
          }
        }
      }
    }
  }

  // Warn about undeclared runtime dependencies in registry/package.json
  const runtimeDeps = Object.keys(registryPkg.dependencies || {});
  for (const dep of runtimeDeps) {
    if (!unionDeclaredDeps.has(dep)) {
      console.warn(
        `[WARN] Dependency '${dep}' in registry/package.json is not declared by any component in the registry.`
      );
    }
  }

  // Rule 8: Catalogue up-to-date check
  const inMemoryCatalogue = generateCatalogueMarkdown();
  if (!fs.existsSync(CATALOGUE_PATH)) {
    errors.push({
      file: CATALOGUE_PATH,
      message: "catalogue/catalogue.md is missing. Run 'pnpm catalogue' to generate it.",
    });
  } else {
    const diskCatalogue = fs.readFileSync(CATALOGUE_PATH, "utf-8");
    if (diskCatalogue.trim() !== inMemoryCatalogue.trim()) {
      errors.push({
        file: CATALOGUE_PATH,
        message:
          "catalogue/catalogue.md is out of date relative to the registry. Run 'pnpm catalogue' to update.",
      });
    }
  }

  // Rule 9: Secrets check in catalogue
  const catalogueToCheck = fs.existsSync(CATALOGUE_PATH)
    ? fs.readFileSync(CATALOGUE_PATH, "utf-8")
    : inMemoryCatalogue;

  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(catalogueToCheck)) {
      errors.push({
        file: CATALOGUE_PATH,
        message: `Catalogue contains sensitive string matching secret pattern: ${pattern.toString()}`,
      });
    }
  }

  return errors;
}

export function runValidation(): void {
  console.log("Validating Statics registry...");
  const errors = validateRegistry();

  if (errors.length > 0) {
    console.error(`\n❌ Validation failed with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(`- [${err.file}]: ${err.message}`);
    }
    process.exit(1);
  }

  console.log("✓ All registry validations passed successfully!");
}

// Execute when run as CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runValidation();
}
