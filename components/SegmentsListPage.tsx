'use client';

import { useState, useEffect, useRef } from 'react';
import {
  CanaryButton,
  CanaryModal,
  ButtonType,
  ButtonSize,
  ButtonColor,
} from '@canary-ui/components';
import Icon from '@mdi/react';
import { mdiDotsHorizontal } from '@mdi/js';
import { MOCK_SEGMENTS } from '@/data/mock-data';
import { Segment, STANDARD_CONDITION_OPTIONS, labelFromSlug } from '@/data/types';

interface Props {
  onCreateNew: () => void;
  onEdit: (uuid: string) => void;
}

function getConditionLabels(segment: Segment): string {
  return segment.expression.conditions
    .map((c) => {
      if (c.type === 'user_defined_field' && c.key) {
        return labelFromSlug(c.key);
      }
      const opt = STANDARD_CONDITION_OPTIONS.find((o) => o.value === c.type);
      return opt?.label || c.type;
    })
    .join(', ');
}

const WHERE_USED: Record<string, string> = {
  'seg-001': 'Check-in, Upsells',
  'seg-002': 'Guest Journey',
  'seg-003': 'Guest Journey',
  'seg-004': 'Check-in, Checkout',
  'seg-005': 'Guest Journey',
  'seg-006': 'Guest Journey, Broadcasts',
  'seg-007': 'Guest Journey',
};

export default function SegmentsListPage({ onCreateNew, onEdit }: Props) {
  const [segments, setSegments] = useState(MOCK_SEGMENTS);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on click outside
  useEffect(() => {
    if (!menuOpenId) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpenId]);

  const handleDelete = () => {
    if (deleteConfirmId) {
      setSegments((prev) => prev.filter((s) => s.uuid !== deleteConfirmId));
      setDeleteConfirmId(null);
    }
  };

  const lastIdx = segments.length - 1;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between bg-white shrink-0"
        style={{ padding: '16px 24px', borderBottom: '1px solid #E5E5E5' }}
      >
        <h1 style={{ fontSize: 18, fontWeight: 500, color: '#000', margin: 0 }}>
          Segments
        </h1>
        <CanaryButton type={ButtonType.PRIMARY} onClick={onCreateNew}>
          Create Segment
        </CanaryButton>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto" style={{ padding: 24, backgroundColor: '#FAFAFA' }}>
        {segments.length === 0 ? (
          <div
            className="flex items-center justify-center"
            style={{ backgroundColor: '#F0F0F0', borderRadius: 4, minHeight: 200 }}
          >
            <p style={{ fontSize: 14, color: '#999' }}>No segments created yet</p>
          </div>
        ) : (
          <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr>
                {['Segment Name', 'Segment Details', 'Where It\'s Used', 'Status'].map((label) => (
                  <th
                    key={label}
                    className="text-left font-['Roboto',sans-serif]"
                    style={{
                      fontSize: 10,
                      lineHeight: '1.5',
                      fontWeight: 500,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#666',
                      padding: '0 16px 12px',
                    }}
                  >
                    {label}
                  </th>
                ))}
                <th style={{ width: 40, paddingBottom: 12 }} />
              </tr>
            </thead>
            <tbody>
              {segments.map((segment, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === lastIdx;

                return (
                  <tr
                    key={segment.uuid}
                    className="cursor-pointer transition-colors hover:bg-gray-50"
                    style={{ height: 52, backgroundColor: '#FFF' }}
                    onClick={() => { setMenuOpenId(null); onEdit(segment.uuid); }}
                  >
                    {/* Name */}
                    <td
                      className="font-['Roboto',sans-serif]"
                      style={{
                        fontSize: 14,
                        color: '#000',
                        padding: '0 16px',
                        borderTop: isFirst ? '1px solid #E5E5E5' : 'none',
                        borderBottom: '1px solid #E5E5E5',
                        borderLeft: '1px solid #E5E5E5',
                        borderTopLeftRadius: isFirst ? 8 : 0,
                        borderBottomLeftRadius: isLast ? 8 : 0,
                      }}
                    >
                      {segment.name}
                    </td>

                    {/* Details */}
                    <td
                      className="font-['Roboto',sans-serif]"
                      style={{
                        fontSize: 14,
                        color: '#333',
                        padding: '0 16px',
                        borderTop: isFirst ? '1px solid #E5E5E5' : 'none',
                        borderBottom: '1px solid #E5E5E5',
                      }}
                    >
                      {getConditionLabels(segment)}
                    </td>

                    {/* Where used */}
                    <td
                      className="font-['Roboto',sans-serif]"
                      style={{
                        fontSize: 14,
                        color: '#333',
                        padding: '0 16px',
                        borderTop: isFirst ? '1px solid #E5E5E5' : 'none',
                        borderBottom: '1px solid #E5E5E5',
                      }}
                    >
                      {WHERE_USED[segment.uuid] || 'Guest Journey'}
                    </td>

                    {/* Status */}
                    <td
                      className="font-['Roboto',sans-serif]"
                      style={{
                        fontSize: 14,
                        color: segment.is_active ? '#16A34A' : '#999',
                        padding: '0 16px',
                        borderTop: isFirst ? '1px solid #E5E5E5' : 'none',
                        borderBottom: '1px solid #E5E5E5',
                      }}
                    >
                      {segment.is_active ? 'Active' : 'Inactive'}
                    </td>

                    {/* Overflow menu */}
                    <td
                      className="relative"
                      style={{
                        padding: '0 8px',
                        borderTop: isFirst ? '1px solid #E5E5E5' : 'none',
                        borderBottom: '1px solid #E5E5E5',
                        borderRight: '1px solid #E5E5E5',
                        borderTopRightRadius: isFirst ? 8 : 0,
                        borderBottomRightRadius: isLast ? 8 : 0,
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <CanaryButton
                        type={ButtonType.ICON_SECONDARY}
                        size={ButtonSize.COMPACT}
                        icon={<Icon path={mdiDotsHorizontal} size={0.75} />}
                        onClick={() => setMenuOpenId(menuOpenId === segment.uuid ? null : segment.uuid)}
                      />
                      {menuOpenId === segment.uuid && (
                        <div
                          ref={menuRef}
                          style={{
                            position: 'absolute',
                            top: 36,
                            right: 8,
                            backgroundColor: '#FFF',
                            border: '1px solid #E5E5E5',
                            borderRadius: 4,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                            zIndex: 50,
                            minWidth: 120,
                            overflow: 'hidden',
                          }}
                        >
                          <button
                            className="w-full text-left px-4 py-2 text-[14px] hover:bg-gray-50"
                            style={{ color: '#333', border: 'none', background: 'none', cursor: 'pointer', display: 'block' }}
                            onClick={() => {
                              setMenuOpenId(null);
                              onEdit(segment.uuid);
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="w-full text-left px-4 py-2 text-[14px] hover:bg-gray-50"
                            style={{ color: '#E40046', border: 'none', background: 'none', cursor: 'pointer', display: 'block' }}
                            onClick={() => {
                              setMenuOpenId(null);
                              setDeleteConfirmId(segment.uuid);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete confirmation */}
      <CanaryModal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete segment"
        size="small"
      >
        <p style={{ fontSize: 14, color: '#333', margin: '0 0 24px', lineHeight: '1.5' }}>
          Are you sure you want to delete this segment? Any messages using this segment will fall back to &quot;All Guests&quot;.
        </p>
        <div className="flex justify-end" style={{ gap: 8 }}>
          <CanaryButton type={ButtonType.OUTLINED} onClick={() => setDeleteConfirmId(null)}>
            Cancel
          </CanaryButton>
          <CanaryButton
            type={ButtonType.PRIMARY}
            color={ButtonColor.DANGER}
            onClick={handleDelete}
          >
            Delete
          </CanaryButton>
        </div>
      </CanaryModal>
    </div>
  );
}
