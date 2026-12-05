/**
 * Layout shared by the GPA and CGPA pages (styles only, no data). Every card on those pages
 * sits inside one centred width, so the rows line up edge to edge.
 */
export const PAGE_WIDTH = "mx-auto w-full max-w-[68rem]";

/**
 * Two cards in a row on wide screens: a wide one on the left (a table or chart) and a narrow one
 * on the right (a summary). Grid rows stretch, so both cards always end up the same height,
 * however many rows either one has. They stack on smaller screens.
 */
export const SPLIT_ROW = "grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_16rem] xl:grid-cols-[minmax(0,1fr)_18rem]";

/**
 * A table beside a summary card on wide screens, always the same height (the row stretches both).
 * The summary column is wide enough that, with the usual six rows, the summary card comes out
 * close to square. They stack on smaller screens.
 */
export const TABLE_SUMMARY_ROW = "grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]";

/** Three equal cards in a row on wide screens, the same height. They stack on smaller screens. */
export const THIRDS_ROW = "grid items-stretch gap-4 lg:grid-cols-3";

/** A card that fills its grid cell, so cards in one row match in height. */
export const BOX = "card flex h-full flex-col overflow-hidden";
export const BOX_HEADER = "border-b border-line px-4 py-2.5 text-sm font-semibold";
