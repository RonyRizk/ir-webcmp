import { FunctionalComponent, VNode, h } from '@stencil/core';
import {
  type ColumnDef,
  type Header,
  type PaginationState,
  type Row,
  type SortingState,
  type TableState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
} from '@tanstack/table-core';
import type { PaginationChangeEvent } from '@/components/ir-pagination/ir-pagination';
import { t } from '@/services/locale/t';
import { flexRender, useTable } from '@/utils/useTable';
import { handleGridFocus, handleGridKeyDown, observeGrid } from '@/components/ui/ir-editable-cell/grid-navigation';

/** What the user has set on a table. Held by the host component, which re-renders on change. */
export interface TableView {
  search: string;
  sorting: SortingState;
  pagination: PaginationState;
}

/** Id of the buttons column, which stays visible when the table scrolls sideways. */
export const ACTIONS_COLUMN = 'actions';

const PAGE_SIZES = [20, 50, 100];

export const INITIAL_TABLE_VIEW: TableView = { search: '', sorting: [], pagination: { pageIndex: 0, pageSize: PAGE_SIZES[0] } };

/** Column option for cells whose text sorts wrongly, such as "GMT+10" before "GMT+2". */
export const sortByNumber =
  <T,>(getNumber: (item: T) => number) =>
  (a: Row<T>, b: Row<T>) =>
    getNumber(a.original) - getNumber(b.original);

const sortByText = (a: Row<any>, b: Row<any>, columnId: string) => String(a.getValue(columnId)).localeCompare(String(b.getValue(columnId)), undefined, { sensitivity: 'base' });

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;
const SORT_ICONS = { asc: 'arrow-up', desc: 'arrow-down' } as const;

function renderHeader(header: Header<any, unknown>) {
  const label = flexRender(header.column.columnDef.header, header.getContext());
  if (!header.column.getCanSort()) {
    return (
      <th key={header.id} scope="col" class={{ 'sticky-column': header.column.id === ACTIONS_COLUMN }}>
        {label}
      </th>
    );
  }
  const direction = header.column.getIsSorted();
  return (
    <th key={header.id} scope="col" class="sortable" aria-sort={direction ? ARIA_SORT[direction] : 'none'} onClick={header.column.getToggleSortingHandler()}>
      <button type="button" class={{ 'searchable-table__sort': true, 'searchable-table__sort--idle': !direction }}>
        <span>{label}</span>
        <wa-icon name={direction ? SORT_ICONS[direction] : 'arrows-up-down'} aria-hidden="true"></wa-icon>
      </button>
    </th>
  );
}

interface SearchableTableProps {
  rows: { id?: number }[];
  /** Accessors return the text on screen, so searching matches what the user sees. */
  columns: ColumnDef<any, any>[];
  view: TableView;
  onViewChange: (view: TableView) => void;
  searchLabel: string;
  /** Lowercase plural used by the pagination, e.g. "cities". */
  recordLabel: string;
  /** Shown when there are no rows at all. A search without a match has its own message. */
  emptyMessage?: string;
  /** Icon above the empty message. */
  emptyIcon?: string;
  /** Takes the height its host gives it: the rows scroll under the headers, above page controls that are always there. */
  fill?: boolean;
  /** Button that adds a row. Sits beside the search, or under the empty message. */
  action?: VNode;
}

/** Table shared by the countries and cities lists. The host must include `searchable-table.css` and `common/table.css`. */
export const SearchableTable: FunctionalComponent<SearchableTableProps> = ({
  rows,
  columns,
  view,
  onViewChange,
  searchLabel,
  recordLabel,
  emptyMessage,
  emptyIcon,
  fill,
  action,
}) => {
  const search = view.search.trim();
  const { pageSize } = view.pagination;
  const changeView = (changes: Partial<TableView>) => onViewChange({ ...view, pagination: { pageSize, pageIndex: 0 }, ...changes });
  const table = useTable<any>({
    data: rows,
    columns,
    state: { globalFilter: search, sorting: view.sorting, pagination: view.pagination },
    // Sorting is the only state the table changes itself.
    onStateChange: state => changeView({ sorting: (state as TableState).sorting }),
    getRowId: row => String(row.id),
    globalFilterFn: 'includesString',
    // The default inspects the first row only, and would skip a column that happens to be blank there.
    getColumnCanGlobalFilter: () => true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex: false,
    enableMultiSort: false,
    sortDescFirst: false,
    defaultColumn: { sortingFn: sortByText, sortUndefined: 'last' },
  });
  const total = table.getFilteredRowModel().rows.length;
  // Removing the last row of the last page would otherwise leave an empty page.
  const pageIndex = Math.min(view.pagination.pageIndex, Math.max(table.getPageCount() - 1, 0));
  if (pageIndex !== view.pagination.pageIndex) {
    table.setOptions(options => ({ ...options, state: { ...options.state, pagination: { pageSize, pageIndex } } }));
  }
  const visibleRows = table.getRowModel().rows;

  const handlePagination = (event: CustomEvent<PaginationChangeEvent>, pagination: PaginationState) => {
    event.stopImmediatePropagation();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).parentElement.querySelector('.table--container').scrollTop = 0;
    changeView({ pagination });
  };

  return (
    <div class={{ 'searchable-table--fill': fill }}>
      {rows.length > 0 && (
        <div class="searchable-table__toolbar">
          <ir-input
            class="searchable-table__search"
            withClear
            label={searchLabel}
            placeholder={searchLabel}
            value={view.search}
            onText-change={(e: CustomEvent<string>) => changeView({ search: e.detail })}
          >
            <wa-icon slot="start" name="magnifying-glass"></wa-icon>
          </ir-input>
          {action}
        </div>
      )}
      <div class="table--container">
        {/* An editable grid: one tab stop, arrow keys inside. */}
        <table class="table data-table" role={rows.length > 0 ? 'grid' : undefined} ref={observeGrid} onFocusin={handleGridFocus} onKeyDown={handleGridKeyDown}>
          {rows.length > 0 && (
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>{headerGroup.headers.map(renderHeader)}</tr>
              ))}
            </thead>
          )}
          <tbody>
            {visibleRows.map(row => (
              <tr class="ir-table-row" key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} class={{ 'sticky-column': cell.column.id === ACTIONS_COLUMN }}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr class="empty-row">
                <td colSpan={columns.length}>
                  <ir-empty-state message={search ? t('Lcz_NoResultsForContext', { fallback: 'No results for %1', params: [search] }) : emptyMessage}>
                    <wa-icon slot="icon" class="searchable-table__empty-icon" name={search ? 'magnifying-glass' : emptyIcon}></wa-icon>
                    {!search && action}
                  </ir-empty-state>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Based on every row, so it does not come and go while searching. */}
      {total > 0 && (fill || rows.length > PAGE_SIZES[0]) && (
        <ir-pagination
          class="data-table--pagination"
          total={total}
          pages={table.getPageCount()}
          pageSize={pageSize}
          currentPage={pageIndex + 1}
          allowPageSizeChange={true}
          pageSizes={PAGE_SIZES}
          showing={{ from: pageIndex * pageSize + 1, to: pageIndex * pageSize + visibleRows.length }}
          recordLabel={recordLabel}
          onPageChange={(e: CustomEvent<PaginationChangeEvent>) => handlePagination(e, { pageSize, pageIndex: e.detail.currentPage - 1 })}
          onPageSizeChange={(e: CustomEvent<PaginationChangeEvent>) => handlePagination(e, { pageSize: e.detail.pageSize, pageIndex: 0 })}
        ></ir-pagination>
      )}
    </div>
  );
};
