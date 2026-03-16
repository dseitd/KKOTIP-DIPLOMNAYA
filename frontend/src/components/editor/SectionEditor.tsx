import { Input } from '@/components/ui/input';
import type { PageSection } from '@/types';

interface SectionEditorProps {
  section: PageSection;
  onUpdate: (props: Record<string, unknown>) => void;
}

export function SectionEditor({ section, onUpdate }: SectionEditorProps) {
  const handleChange = (key: string, value: unknown) => {
    onUpdate({ [key]: value });
  };

  return (
    <div className="p-4 space-y-4">
      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
        Настройки секции
      </h4>

      {section.type === 'hero' && (
        <>
          <Field label="Заголовок">
            <Input
              value={(section.props.title as string) ?? ''}
              onChange={(e) => handleChange('title', e.target.value)}
            />
          </Field>
          <Field label="Подзаголовок">
            <Input
              value={(section.props.subtitle as string) ?? ''}
              onChange={(e) => handleChange('subtitle', e.target.value)}
            />
          </Field>
          <Field label="Описание">
            <textarea
              className="flex w-full rounded-lg border border-input bg-muted/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-20 resize-y"
              value={(section.props.description as string) ?? ''}
              onChange={(e) => handleChange('description', e.target.value)}
            />
          </Field>
          <Field label="Текст кнопки">
            <Input
              value={(section.props.ctaText as string) ?? ''}
              onChange={(e) => handleChange('ctaText', e.target.value)}
            />
          </Field>
          <Field label="Ссылка кнопки">
            <Input
              value={(section.props.ctaLink as string) ?? ''}
              onChange={(e) => handleChange('ctaLink', e.target.value)}
            />
          </Field>
        </>
      )}

      {section.type === 'featuredProducts' && (
        <>
          <Field label="Заголовок">
            <Input
              value={(section.props.title as string) ?? ''}
              onChange={(e) => handleChange('title', e.target.value)}
            />
          </Field>
          <Field label="Количество">
            <Input
              type="number"
              value={String(section.props.limit ?? 6)}
              onChange={(e) => handleChange('limit', parseInt(e.target.value) || 6)}
            />
          </Field>
        </>
      )}

      {section.type === 'textBlock' && (
        <>
          <Field label="Заголовок">
            <Input
              value={(section.props.title as string) ?? ''}
              onChange={(e) => handleChange('title', e.target.value)}
            />
          </Field>
          <Field label="Текст">
            <textarea
              className="flex w-full rounded-lg border border-input bg-muted/50 px-3 py-2 text-sm text-foreground min-h-32 resize-y"
              value={(section.props.text as string) ?? ''}
              onChange={(e) => handleChange('text', e.target.value)}
            />
          </Field>
          <Field label="Выравнивание">
            <div className="flex gap-2">
              {(['left', 'center', 'right'] as const).map((align) => (
                <button
                  key={align}
                  onClick={() => handleChange('alignment', align)}
                  className={`px-3 py-1 rounded-md text-sm border ${
                    section.props.alignment === align
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {align === 'left' ? 'Лево' : align === 'center' ? 'Центр' : 'Право'}
                </button>
              ))}
            </div>
          </Field>
        </>
      )}

      {section.type === 'banner' && (
        <>
          <Field label="Заголовок">
            <Input
              value={(section.props.title as string) ?? ''}
              onChange={(e) => handleChange('title', e.target.value)}
            />
          </Field>
          <Field label="Текст">
            <Input
              value={(section.props.text as string) ?? ''}
              onChange={(e) => handleChange('text', e.target.value)}
            />
          </Field>
          <Field label="Текст кнопки">
            <Input
              value={(section.props.buttonText as string) ?? ''}
              onChange={(e) => handleChange('buttonText', e.target.value)}
            />
          </Field>
          <Field label="Цвет фона">
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={(section.props.bgColor as string) ?? '#FFFFFF'}
                onChange={(e) => handleChange('bgColor', e.target.value)}
                className="h-8 w-8 rounded cursor-pointer"
              />
              <Input
                value={(section.props.bgColor as string) ?? '#FFFFFF'}
                onChange={(e) => handleChange('bgColor', e.target.value)}
                className="flex-1"
              />
            </div>
          </Field>
        </>
      )}

      {section.type === 'spacer' && (
        <Field label="Высота (px)">
          <Input
            type="number"
            value={String(section.props.height ?? 80)}
            onChange={(e) => handleChange('height', parseInt(e.target.value) || 80)}
          />
        </Field>
      )}

      {section.type === 'brandsShowcase' && (
        <Field label="Заголовок">
          <Input
            value={(section.props.title as string) ?? ''}
            onChange={(e) => handleChange('title', e.target.value)}
          />
        </Field>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}
