import { useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Eye, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SortableSection } from './SortableSection';
import { SectionRenderer } from './SectionRenderer';
import type { PageSection } from '@/types';

interface PageBuilderProps {
  sections: PageSection[];
  onSave: (sections: PageSection[]) => Promise<void>;
  title?: string;
}

const SECTION_TEMPLATES: { type: string; label: string; icon: string; defaultProps: Record<string, unknown> }[] = [
  {
    type: 'hero',
    label: 'Hero баннер',
    icon: '🎯',
    defaultProps: {
      title: 'Заголовок',
      subtitle: 'Подзаголовок',
      description: 'Описание секции',
      ctaText: 'Кнопка',
      ctaLink: '/catalog',
      backgroundStyle: 'gradient',
    },
  },
  {
    type: 'featuredProducts',
    label: 'Товары',
    icon: '🛍️',
    defaultProps: { title: 'Наши товары', limit: 6 },
  },
  {
    type: 'textBlock',
    label: 'Текстовый блок',
    icon: '📝',
    defaultProps: {
      title: 'О бренде',
      text: 'Расскажите о своём бренде...',
      alignment: 'center',
    },
  },
  {
    type: 'imageGallery',
    label: 'Галерея',
    icon: '🖼️',
    defaultProps: { title: 'Lookbook', images: [], columns: 3 },
  },
  {
    type: 'banner',
    label: 'Баннер',
    icon: '📢',
    defaultProps: {
      title: 'Новая коллекция',
      text: 'Уже в продаже',
      buttonText: 'Смотреть',
      buttonLink: '/catalog',
      bgColor: '#e5ff1b',
      textColor: '#000000',
    },
  },
  {
    type: 'brandsShowcase',
    label: 'Бренды',
    icon: '⭐',
    defaultProps: { title: 'Бренды' },
  },
  {
    type: 'spacer',
    label: 'Отступ',
    icon: '↕️',
    defaultProps: { height: 80 },
  },
];

export function PageBuilder({ sections: initialSections, onSave, title }: PageBuilderProps) {
  const [sections, setSections] = useState<PageSection[]>(initialSections);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showAddPanel, setShowAddPanel] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSections((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }, []);

  const addSection = (type: string) => {
    const template = SECTION_TEMPLATES.find((t) => t.type === type);
    if (!template) return;

    const newSection: PageSection = {
      id: `${type}-${Date.now()}`,
      type,
      props: { ...template.defaultProps },
    };
    setSections((prev) => [...prev, newSection]);
    setShowAddPanel(false);
  };

  const duplicateSection = (id: string) => {
    const section = sections.find((s) => s.id === id);
    if (!section) return;

    const newSection: PageSection = {
      ...section,
      id: `${section.type}-${Date.now()}`,
    };
    
    const index = sections.findIndex((s) => s.id === id);
    setSections((prev) => [
      ...prev.slice(0, index + 1),
      newSection,
      ...prev.slice(index + 1),
    ]);
  };

  const removeSection = (id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    if (editingSection === id) setEditingSection(null);
  };

  const updateSection = (id: string, props: Record<string, unknown>) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, props: { ...s.props, ...props } } : s)),
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(sections);
    } finally {
      setIsSaving(false);
    }
  };

  if (previewMode) {
    return (
      <div>
        <div className="sticky top-0 z-50 flex items-center justify-between bg-card border-b border-border px-4 py-2">
          <span className="text-sm font-medium">Предпросмотр</span>
          <Button size="sm" variant="outline" onClick={() => setPreviewMode(false)}>
            Закрыть
          </Button>
        </div>
        <div>
          {sections.map((section) => (
            <SectionRenderer key={section.id} section={section} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-card/95 backdrop-blur-sm px-6 py-3">
        <div>
          <h1 className="text-lg font-bold">{title ?? 'Конструктор страницы'}</h1>
          <p className="text-xs text-muted-foreground">{sections.length} секций</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setPreviewMode(true)}>
            <Eye size={16} /> Предпросмотр
          </Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            <Save size={16} /> {isSaving ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sections.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <AnimatePresence>
              {sections.map((section) => (
                <SortableSection
                  key={section.id}
                  section={section}
                  isEditing={editingSection === section.id}
                  onEdit={() => setEditingSection(editingSection === section.id ? null : section.id)}
                  onRemove={() => removeSection(section.id)}
                  onDuplicate={() => duplicateSection(section.id)}
                  onUpdate={(props) => updateSection(section.id, props)}
                />
              ))}
            </AnimatePresence>
          </SortableContext>
        </DndContext>

        <motion.div
          className="mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {showAddPanel ? (
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Добавить секцию</h3>
                <Button size="sm" variant="ghost" onClick={() => setShowAddPanel(false)}>
                  Отмена
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {SECTION_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.type}
                    onClick={() => addSection(tmpl.type)}
                    className="flex flex-col items-center gap-2 rounded-lg border border-border p-4 hover:bg-muted hover:border-primary/50 transition-all"
                  >
                    <span className="text-2xl">{tmpl.icon}</span>
                    <span className="text-sm font-medium">{tmpl.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full border-dashed h-14"
              onClick={() => setShowAddPanel(true)}
            >
              <Plus size={18} /> Добавить секцию
            </Button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
