import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getComponentBySlug } from "@/lib/registry";
import { createZipBuffer, type ZipEntry } from "@/lib/zip";

function resolveComponentDir(category: string, slug: string): string | null {
  const candidates = [
    path.resolve(process.cwd(), "..", "..", "registry", "components", category, slug),
    path.resolve(process.cwd(), "registry", "components", category, slug),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function isExcludedFromExport(relPath: string): boolean {
  const normalized = relPath.replace(/\\/g, "/").toLowerCase();
  return (
    normalized.includes("tweak-station") ||
    normalized === "preview.tsx" ||
    normalized.endsWith("/preview.tsx")
  );
}

function buildUsageReadme(
  title: string,
  slug: string,
  description: string,
  deps: string[]
): string {
  const installLine =
    deps.length > 0 ? `npm install ${deps.join(" ")}` : "No external runtime dependencies required.";

  return `# ${title}

${description}

## Installation

${deps.length > 0 ? `\`\`\`bash\n${installLine}\n\`\`\`` : installLine}

## Usage

Copy the \`component/\` folder into your project and import the default export from \`component/component.tsx\`.
`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const comp = getComponentBySlug(slug);

  if (!comp || !comp.downloadable) {
    return NextResponse.json(
      { error: "Component is not available for download." },
      { status: 404 }
    );
  }

  const compDir = resolveComponentDir(comp.category, comp.slug);
  if (!compDir) {
    return NextResponse.json(
      { error: "Component source directory not found." },
      { status: 404 }
    );
  }

  const entries: ZipEntry[] = [];

  for (const file of comp.files) {
    if (isExcludedFromExport(file.path)) continue;

    const fullPath = path.resolve(compDir, file.path);
    if (!fullPath.startsWith(compDir) || !fs.existsSync(fullPath)) continue;

    entries.push({
      name: `${comp.slug}/component/${file.path}`,
      content: fs.readFileSync(fullPath),
    });
  }

  entries.push({
    name: `${comp.slug}/README.md`,
    content: Buffer.from(
      buildUsageReadme(
        comp.title,
        comp.slug,
        comp.description,
        comp.dependencies?.production || []
      ),
      "utf-8"
    ),
  });

  const zipBuffer = createZipBuffer(entries);

  return new NextResponse(new Uint8Array(zipBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${comp.slug}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}

