import { useEffect } from 'react';

export const SeoHead: React.FC<{ title: string; description?: string }> = ({
  title,
  description,
}) => {
  useEffect(() => {
    document.title = `${title} | NEXORA STUDIOS — Imagine. Create. Play.`;
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', description);
    }
  }, [title, description]);
  return null;
};
