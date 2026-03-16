import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { GripVertical, Settings, Trash2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionEditor } from './SectionEditor';
import { SectionRenderer } from './SectionRenderer';
import type { PageSection } from '@/types';

interface SortableSectionProps {
  section: PageSection;
  isEditing: boolean;
  onEdit: () => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onUpdate: (props: Record<string, unknown>) => void;
}

const TYPE_LABELS: Record<string, string> = {
  hero: 'Hero баннер',
  featuredProducts: 'Товары',
  textBlock: 'Текст',
  imageGallery: 'Галерея',
  banner: 'Баннер',
  brandsShowcase: 'Бренды',
  spacer: 'Отступ',
};

export function SortableSection({
  section,
  isEditing,
  onEdit,
  onRemove,
  onDuplicate,
  onUpdate,
}: SortableSectionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-4"
    >
      <div className="rounded-xl border border-border bg-card overflow-hidden group">
        <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border">
          <div className="flex items-center gap-2">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1"
            >
              <GripVertical size={16} />
            </button>
            <span className="text-sm font-medium">
              {TYPE_LABELS[section.type] ?? section.type}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" onClick={onEdit} title="Настройки">
              <Settings size={14} />
            </Button>
            <Button size="sm" variant="ghost" onClick={onDuplicate} title="Дублировать">
              <Copy size={14} />
            </Button>
            <Button size="sm" variant="ghost" onClick={onRemove} className="text-destructive hover:text-destructive" title="Удалить">
              <Trash2 size={14} />
            </Button>
          </div>
        </div>

        <div className="p-4 pointer-events-none opacity-60 scale-[0.85] origin-top-left max-h-40 overflow-hidden">
          <SectionRenderer section={section} />
        </div>

        {isEditing && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-border"
          >
            <SectionEditor section={section} onUpdate={onUpdate} />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
