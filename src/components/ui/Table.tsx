import React, { useMemo, useState } from 'react';
import { Icon } from '../icons/Icon';
import { radius, motion } from '../../theme/tokens';

export interface TableColumn<T> {
  key: string;
  header: string;
  flex?: number;
  minWidth?: number;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  align?: 'left' | 'right';
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyState?: React.ReactNode;
}

export function Table<T>({
  data,
  columns,
  keyExtractor,
  onRowClick,
  emptyState,
}: TableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col || !col.sortValue) return data;
    const getter = col.sortValue;
    return [...data].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, columns, sortKey, sortDir]);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <div style={{ minWidth: columns.reduce((acc, c) => acc + (c.minWidth ?? 100), 0) }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 16px',
            borderBottom: '1px solid var(--hairline)',
          }}
        >
          {columns.map((col) => (
            <div
              key={col.key}
              style={{
                flex: col.flex ?? 1,
                minWidth: col.minWidth ?? 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start',
              }}
            >
              {col.sortable ? (
                <button
                  type="button"
                  onClick={() => toggleSort(col.key)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    border: 'none',
                    background: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 600,
                    color: sortKey === col.key ? 'var(--type)' : 'var(--type-60)',
                  }}
                >
                  {col.header}
                  <Icon
                    name="ChevronDown"
                    size={13}
                    style={{
                      transform:
                        sortKey === col.key && sortDir === 'desc' ? 'rotate(180deg)' : 'rotate(0deg)',
                      opacity: sortKey === col.key ? 1 : 0.4,
                      transition: `transform ${motion.fast}`,
                    }}
                  />
                </button>
              ) : (
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--type-60)' }}>
                  {col.header}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Rows */}
        {sortedData.map((row) => (
          <TableRow
            key={keyExtractor(row)}
            row={row}
            columns={columns}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

function TableRow<T>({
  row,
  columns,
  onClick,
}: {
  row: T;
  columns: TableColumn<T>[];
  onClick?: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        borderRadius: radius.lg,
        backgroundColor: hovered ? 'var(--nav-hover)' : 'transparent',
        cursor: onClick ? 'pointer' : 'default',
        transition: `background-color ${motion.fast}`,
      }}
    >
      {columns.map((col) => (
        <div
          key={col.key}
          style={{
            flex: col.flex ?? 1,
            minWidth: col.minWidth ?? 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start',
            minHeight: 24,
          }}
        >
          {col.render(row)}
        </div>
      ))}
    </div>
  );
}
