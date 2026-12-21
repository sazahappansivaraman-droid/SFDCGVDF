import React, { useEffect, useState } from 'react';
import { Calendar, Clock, BookOpen } from 'lucide-react';
import { dataService } from '../services/dataService';
import { BlogPost } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { SeoHead } from '../components/common/SeoHead';

export const BlogPage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  useEffect(() => {
    dataService.getBlogPosts().then(setPosts);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <SeoHead
        title="Blog & Development Updates"
        description="Engineering notes, 3D pipeline insights, and production devlogs from NEXORA STUDIOS."
      />

      <div className="space-y-3 max-w-2xl">
        <Badge variant="purple">Studio Devlogs</Badge>
        <h1 className="text-4xl font-display font-bold text-slate-900 dark:text-white">
          Engineering Blog &amp; Development Updates
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Deep dives on 2D/3D game feel, WebGL performance, multiplayer synchronization, and studio
          production practices.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {posts.map((post) => (
          <article
            key={post.id}
            onClick={() => setActivePost(post)}
            className="nx-card nx-card-hover p-6 cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="blue">{post.category}</Badge>
                {post.isDemo && <Badge variant="demo">Demo Post</Badge>}
              </div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {post.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {post.excerpt}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {post.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> {post.readTime}
              </span>
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={Boolean(activePost)}
        onClose={() => setActivePost(null)}
        title={activePost?.title || ''}
        subtitle={activePost ? `${activePost.author} · ${activePost.publishedAt}` : ''}
      >
        {activePost && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="blue">{activePost.category}</Badge>
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> {activePost.readTime}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {activePost.content}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};
