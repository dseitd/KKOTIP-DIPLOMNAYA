import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PageBuilder } from '@/components/editor/PageBuilder';
import type { PageSection, SitePage } from '@/types';

export function AdminEditorPage() {
  const queryClient = useQueryClient();

  const { data: homePage } = useQuery({
    queryKey: ['admin-home-page'],
    queryFn: () => api.get<SitePage>('/pages/home'),
  });

  const saveHomePage = useMutation({
    mutationFn: async (sections: PageSection[]): Promise<void> => {
      await api.put('/pages/site/home', { sections, isPublished: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-home-page'] });
      queryClient.invalidateQueries({ queryKey: ['pages', 'home'] });
    },
  });

  return (
    <div className="-mx-4 -my-6 lg:-mx-8">
      <PageBuilder
        sections={homePage?.sections ?? []}
        onSave={(sections) => saveHomePage.mutateAsync(sections)}
        title="Главная страница MERCHWORK"
      />
    </div>
  );
}
