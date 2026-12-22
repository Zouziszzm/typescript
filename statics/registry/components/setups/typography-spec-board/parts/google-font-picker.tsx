"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import type { FontRole } from "./tokens";
import {
  buildFontFamilyCss,
  buildGoogleFontsCssImport,
  fetchGoogleFontsCatalog,
  type GoogleFontCategoryFilter,
  type GoogleFontItem,
} from "./google-fonts";
import { BracketButton } from "./ui-primitives";

const VISIBLE_LIMIT = 25;

const DEFAULT_CATEGORY_BY_ROLE: Record<FontRole, GoogleFontCategoryFilter> = {
  display: "all",
  serif: "serif",
  sans: "sans-serif",
  mono: "monospace",
};

export interface GoogleFontPickerRowProps {
  displayFamily: string;
  onSelectDisplayFamily: (family: string) => void;
  serifFamily: string;
  onSelectSerifFamily: (family: string) => void;
  sansFamily: string;
  onSelectSansFamily: (family: string) => void;
  monoFamily: string;
  onSelectMonoFamily: (family: string) => void;
  customSampleText?: string;
}

export function GoogleFontPickerRow({
  displayFamily,
  onSelectDisplayFamily,
  serifFamily,
  onSelectSerifFamily,
  sansFamily,
  onSelectSansFamily,
  monoFamily,
  onSelectMonoFamily,
  customSampleText = "",
}: GoogleFontPickerRowProps) {
  const [openRole, setOpenRole] = useState<FontRole | null>(null);
  const [catalog, setCatalog] = useState<GoogleFontItem[]>([]);
  const [loadingFonts, setLoadingFonts] = useState<boolean>(false);
  const [fontError, setFontError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<GoogleFontCategoryFilter>("all");
  const [page, setPage] = useState<number>(0);
  const [hoveredFamily, setHoveredFamily] = useState<string | null>(null);

  useEffect(() => {
    if (!openRole) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenRole(null);
        setHoveredFamily(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openRole]);

  const loadCatalogIfNeeded = useCallback(() => {
    if (catalog.length > 0 || loadingFonts) return;
    setLoadingFonts(true);
    setFontError(null);
    fetchGoogleFontsCatalog()
      .then((items) => {
        setCatalog(items);
        setLoadingFonts(false);
      })
      .catch((err: Error) => {
        setFontError(err.message || "Failed to load Google Fonts API");
        setLoadingFonts(false);
      });
  }, [catalog.length, loadingFonts]);

  const openModalForRole = (role: FontRole) => {
    setOpenRole(role);
    setCategoryFilter(DEFAULT_CATEGORY_BY_ROLE[role]);
    setSearchQuery("");
    setPage(0);
    setHoveredFamily(null);
    loadCatalogIfNeeded();
  };

  const switchRoleInModal = (role: FontRole) => {
    setOpenRole(role);
    setCategoryFilter(DEFAULT_CATEGORY_BY_ROLE[role]);
    setPage(0);
    setHoveredFamily(null);
  };

  const closeModal = () => {
    setOpenRole(null);
    setHoveredFamily(null);
  };

  const filteredFonts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (q && !item.family.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [catalog, categoryFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredFonts.length / VISIBLE_LIMIT));
  const visibleFonts = useMemo(
    () => filteredFonts.slice(page * VISIBLE_LIMIT, (page + 1) * VISIBLE_LIMIT),
    [filteredFonts, page]
  );

  // Dynamically load Google Fonts CSS for the currently visible items + active selections
  const previewFontsCss = useMemo(
    () =>
      buildGoogleFontsCssImport([
        displayFamily,
        serifFamily,
        sansFamily,
        monoFamily,
        ...visibleFonts.map((f) => f.family),
      ]),
    [displayFamily, serifFamily, sansFamily, monoFamily, visibleFonts]
  );

  const activeRoleFamily =
    openRole === "display"
      ? displayFamily
      : openRole === "serif"
      ? serifFamily
      : openRole === "mono"
      ? monoFamily
      : sansFamily;

  const handleSelectFont = (family: string) => {
    if (openRole === "display") onSelectDisplayFamily(family);
    else if (openRole === "serif") onSelectSerifFamily(family);
    else if (openRole === "mono") onSelectMonoFamily(family);
    else if (openRole === "sans") onSelectSansFamily(family);
  };

  const roles: { role: FontRole; label: string; value: string }[] = [
    { role: "display", label: "DISPLAY", value: displayFamily },
    { role: "serif", label: "SERIF", value: serifFamily },
    { role: "sans", label: "SANS", value: sansFamily },
    { role: "mono", label: "MONO", value: monoFamily },
  ];

  // Live 3-font preview families (updates on hover or selection)
  const previewDisplay = openRole === "display" && hoveredFamily ? hoveredFamily : displayFamily;
  const previewSerif = openRole === "serif" && hoveredFamily ? hoveredFamily : serifFamily;
  const previewSans = openRole === "sans" && hoveredFamily ? hoveredFamily : sansFamily;

  const displayPreviewText = customSampleText.trim() || "Visual Harmony";

  return (
    <div className="relative py-2.5">
      {openRole && previewFontsCss && <style>{previewFontsCss}</style>}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
        <div className="sm:col-span-3 flex items-center gap-2 uppercase tracking-wider">
          <span className="text-[#a39e95]">03</span>
          <span className="font-semibold text-[#141414]">GOOGLE FONTS API</span>
        </div>

        <div className="sm:col-span-9 flex flex-wrap items-center gap-x-6 gap-y-2">
          {roles.map(({ role, label, value }) => {
            const isOpen = openRole === role;
            return (
              <div key={role} className="flex items-center gap-2">
                <span className="text-[#73706b]">{label}:</span>
                <button
                  type="button"
                  onClick={() => openModalForRole(role)}
                  className={`bg-transparent p-0 m-0 border-0 cursor-pointer transition-colors flex items-center gap-1.5 ${
                    isOpen ? "text-[#141414] font-semibold" : "text-[#73706b] hover:text-[#141414]"
                  }`}
                >
                  <span className="font-mono text-xs">[</span>
                  <span
                    className="text-sm text-[#141414]"
                    style={{ fontFamily: buildFontFamilyCss(value) }}
                  >
                    {value}
                  </span>
                  <span className="font-mono text-[10px]">{isOpen ? "▴" : "▾"}</span>
                  <span className="font-mono text-xs">]</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Centered Font Selector Modal with 3-Font Live Preview Box */}
      {openRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/45 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Google Fonts Selector"
            className="w-full max-w-3xl max-h-[88vh] bg-white border border-[#141414] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header & Role Switcher */}
            <div className="px-4 py-3 border-b border-[#e8e4dc] bg-[#fbf9f5] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#141414]">
                  03 / FONT SELECTOR
                </span>
                <span className="text-[#d3cdc3]">|</span>
                <div className="flex flex-wrap items-center gap-2">
                  {roles.map(({ role, label }) => (
                    <BracketButton
                      key={role}
                      label={label}
                      active={openRole === role}
                      onClick={() => switchRoleInModal(role)}
                    />
                  ))}
                </div>
              </div>
              <BracketButton label="× ESC" onClick={closeModal} />
            </div>

            {/* 3-Font Live Preview Box: Display (Big) + Serif (Sub Text) + Sans (Description) */}
            <div className="px-5 py-4 border-b border-[#e8e4dc] bg-white space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#a39e95]">
                <span>LIVE 3-FONT PAIRING PREVIEW</span>
                {hoveredFamily && (
                  <span className="text-[#141414]">PREVIEWING: {hoveredFamily}</span>
                )}
              </div>

              <div className="border border-[#e8e4dc] bg-[#fbf9f5] p-4 space-y-2">
                {/* 1. Display Font — Big */}
                <div
                  className="text-3xl sm:text-4xl font-semibold leading-[1.08] tracking-tight text-[#141414] truncate"
                  style={{ fontFamily: buildFontFamilyCss(previewDisplay, "sans-serif") }}
                >
                  {displayPreviewText}
                </div>

                {/* 2. Sub Text — Serif (or any selected) */}
                <div
                  className="text-base sm:text-lg leading-snug text-[#4a4742]"
                  style={{ fontFamily: buildFontFamilyCss(previewSerif, "serif") }}
                >
                  Editorial contrast and typographic rhythm across every scale.
                </div>

                {/* 3. Description — Sans (or any selected) */}
                <p
                  className="text-xs sm:text-sm leading-relaxed text-[#73706b] max-w-2xl"
                  style={{ fontFamily: buildFontFamilyCss(previewSans, "sans-serif") }}
                >
                  Pair an expressive display headline with a refined serif subtext and a crisp,
                  legible sans-serif description for clear visual hierarchy.
                </p>

                {/* Active 3-Font Legend */}
                <div className="pt-2 border-t border-[#e8e4dc] flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-wider text-[#73706b]">
                  <span className={openRole === "display" ? "text-[#141414] font-semibold" : ""}>
                    DISPLAY: {previewDisplay}
                  </span>
                  <span className="text-[#d3cdc3]">·</span>
                  <span className={openRole === "serif" ? "text-[#141414] font-semibold" : ""}>
                    SERIF: {previewSerif}
                  </span>
                  <span className="text-[#d3cdc3]">·</span>
                  <span className={openRole === "sans" ? "text-[#141414] font-semibold" : ""}>
                    SANS: {previewSans}
                  </span>
                </div>
              </div>
            </div>

            {/* Search & Category Filter Header */}
            <div className="px-4 py-2.5 border-b border-[#e8e4dc] space-y-2 bg-[#fbf9f5]">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  autoFocus
                  placeholder={`Search ${openRole} font...`}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(0);
                  }}
                  className="w-full bg-transparent border-b border-[#d3cdc3] focus:border-[#141414] text-[#141414] placeholder:text-[#a39e95] py-1 text-xs font-mono focus:outline-none"
                />
                {searchQuery && (
                  <BracketButton
                    label="×"
                    onClick={() => {
                      setSearchQuery("");
                      setPage(0);
                    }}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                {(
                  ["all", "sans-serif", "serif", "display", "monospace"] as GoogleFontCategoryFilter[]
                ).map((cat) => (
                  <BracketButton
                    key={cat}
                    label={cat === "sans-serif" ? "sans" : cat === "monospace" ? "mono" : cat}
                    active={categoryFilter === cat}
                    onClick={() => {
                      setCategoryFilter(cat);
                      setPage(0);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Scrollable Font List */}
            <div
              className="flex-1 min-h-[200px] overflow-y-auto divide-y divide-[#e8e4dc]"
              onMouseLeave={() => setHoveredFamily(null)}
            >
              {loadingFonts && (
                <div className="p-6 text-xs font-mono text-[#73706b]">
                  Loading Google Fonts API...
                </div>
              )}

              {fontError && (
                <div className="p-6 text-xs font-mono text-red-600">{fontError}</div>
              )}

              {!loadingFonts &&
                !fontError &&
                visibleFonts.map((item) => {
                  const isSelected =
                    activeRoleFamily.toLowerCase() === item.family.toLowerCase();
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setHoveredFamily(item.family)}
                      onFocus={() => setHoveredFamily(item.family)}
                      onClick={() => handleSelectFont(item.family)}
                      className={`w-full text-left px-4 py-2.5 border-0 flex items-baseline justify-between gap-3 cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#fbf9f5] text-[#141414] font-semibold"
                          : "bg-transparent text-[#73706b] hover:bg-[#fbf9f5] hover:text-[#141414]"
                      }`}
                    >
                      <span
                        className="text-lg leading-tight truncate text-[#141414]"
                        style={{
                          fontFamily: buildFontFamilyCss(item.family, item.category),
                        }}
                      >
                        {item.family}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#a39e95] shrink-0">
                        {isSelected ? "[ACTIVE]" : `[${item.category}]`}
                      </span>
                    </button>
                  );
                })}

              {!loadingFonts && !fontError && visibleFonts.length === 0 && (
                <div className="p-6 text-xs font-mono text-[#a39e95]">
                  No matching fonts found.
                </div>
              )}
            </div>

            {/* Modal Footer Pagination & Done */}
            <div className="px-4 py-2.5 border-t border-[#e8e4dc] bg-[#fbf9f5] flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono text-[#73706b]">
              <span>
                {!loadingFonts && !fontError
                  ? `${filteredFonts.length} FONTS · ${page + 1}/${totalPages}`
                  : "GOOGLE FONTS"}
              </span>
              <div className="flex items-center gap-3">
                {!loadingFonts && !fontError && (
                  <>
                    <BracketButton
                      label="PREV"
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                    />
                    <BracketButton
                      label="NEXT"
                      onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    />
                    <span className="text-[#d3cdc3]">|</span>
                  </>
                )}
                <BracketButton label="DONE" active onClick={closeModal} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
