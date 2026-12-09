import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, ImagePlus, Loader2, Pencil, Trash2 } from 'lucide-react';
import type { Blog } from '@/lib/types';
import { EmptyState, StatusPill } from './ui';
import { formatDate, imageSrc } from './format';


type EditorProps = { blog: Blog | null; onSubmit: (data: FormData, blog: Blog | null) => Promise<boolean>; onCancel: () => void };

function BlogEditor({ blog, onSubmit, onCancel }: EditorProps) {
  const [form, setForm] = useState({
    title: blog?.title || '', excerpt: blog?.excerpt || '', content: blog?.content || '', tags: (blog?.tags || []).join(', '),
    author: blog?.author || 'Silonka Team', readTime: String(blog?.readTime || 5), published: blog?.published || false,
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(imageSrc(blog?.image));
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (preview.startsWith('blob:')) URL.revokeObjectURL(preview); }, [preview]);
  const set = <K extends keyof typeof form>(key: K, value: typeof form[K]) => setForm(previous => ({ ...previous, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData();
    data.append('title', form.title.trim()); data.append('excerpt', form.excerpt.trim()); data.append('content', form.content);
    data.append('tags', JSON.stringify(form.tags.split(',').map(tag => tag.trim()).filter(Boolean)));
    data.append('author', form.author.trim()); data.append('readTime', form.readTime); data.append('published', String(form.published));
    if (file) data.append('image', file); else if (blog?.image) data.append('image', blog.image);
    setBusy(true);
    try { await onSubmit(data, blog); } finally { setBusy(false); }
  };

  return <form className="admin-panel adm-blog-editor" onSubmit={submit} aria-label={blog ? 'Edit post' : 'New post'}>
    <header className="admin-panel-header"><h2>{blog ? 'Edit post' : 'New post'}</h2></header>
    <fieldset disabled={busy} className="adm-blog-layout">
      <div className="adm-blog-main">
        <div className="admin-field"><label htmlFor="blog-title">Title</label><input id="blog-title" className="admin-input lg" required autoFocus maxLength={200} value={form.title} onChange={e => set('title', e.target.value)} /></div>
        <div className="admin-field"><label htmlFor="blog-excerpt">Summary</label><textarea id="blog-excerpt" className="admin-input" required rows={2} maxLength={500} value={form.excerpt} onChange={e => set('excerpt', e.target.value)} /><p className="admin-hint">Shown on the blog list and in search results.</p></div>
        <div className="admin-field"><label htmlFor="blog-content">Content</label><textarea id="blog-content" className="admin-input adm-content-input" required rows={16} value={form.content} placeholder={'## Introduction\n\nStart writing…'} onChange={e => set('content', e.target.value)} /><p className="admin-hint">Use <code>##</code> for headings, <code>-</code> for lists and <code>&gt;</code> for quotes.</p></div>
      </div>
      <aside className="adm-blog-side">
        <div className="admin-field"><span className="admin-label">Status</span>
          <button type="button" role="switch" aria-checked={form.published} className="adm-switch" onClick={() => set('published', !form.published)}><span aria-hidden="true" />{form.published ? 'Published' : 'Draft'}</button>
          <p className="admin-hint">{form.published ? 'Visible on the blog after saving.' : 'Only visible here until published.'}</p></div>
        <div className="admin-field"><span className="admin-label">Cover image</span>
          <button type="button" className="adm-cover" onClick={() => input.current?.click()}>{preview ? <img src={preview} alt="" /> : <span><ImagePlus size={20} />Upload image</span>}</button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} aria-label="Upload cover image" onChange={e => { const next = e.target.files?.[0]; if (next) { setFile(next); setPreview(URL.createObjectURL(next)); } e.target.value = ''; }} />
          <p className="admin-hint">JPG, PNG, WebP or AVIF, up to 5 MB.{preview && ' Click the image to replace it.'}</p></div>
        <div className="admin-field"><label htmlFor="blog-tags">Tags</label><input id="blog-tags" className="admin-input" placeholder="cinnamon, recipes" value={form.tags} onChange={e => set('tags', e.target.value)} /><p className="admin-hint">Separate with commas.</p></div>
        <div className="adm-form-grid tight">
          <div className="admin-field"><label htmlFor="blog-author">Author</label><input id="blog-author" className="admin-input" maxLength={80} value={form.author} onChange={e => set('author', e.target.value)} /></div>
          <div className="admin-field"><label htmlFor="blog-readtime">Read time (min)</label><input id="blog-readtime" className="admin-input" type="number" min={1} max={120} value={form.readTime} onChange={e => set('readTime', e.target.value)} /></div>
        </div>
      </aside>
    </fieldset>
    <footer className="adm-form-footer"><button type="button" className="admin-button secondary" disabled={busy} onClick={onCancel}>Cancel</button><button type="submit" className="admin-button primary" disabled={busy}>{busy && <Loader2 size={15} className="animate-spin" />}{blog ? 'Save changes' : form.published ? 'Publish post' : 'Save draft'}</button></footer>
  </form>;
}

type Props = { blogs: Blog[]; editor: { open: boolean; blog: Blog | null }; onNew: () => void; onEdit: (blog: Blog) => void; onCancel: () => void; onSubmit: EditorProps['onSubmit']; onDelete: (blog: Blog) => void };

export default function AdminBlog({ blogs, editor, onNew, onEdit, onCancel, onSubmit, onDelete }: Props) {
  return <div className="adm-stack">
    {editor.open && <BlogEditor key={editor.blog?._id || 'new'} blog={editor.blog} onSubmit={onSubmit} onCancel={onCancel} />}
    <section className="admin-panel" aria-label="Blog posts">
      {blogs.length ? <div className="admin-table-wrap"><table className="admin-table">
        <thead><tr><th>Post</th><th>Status</th><th>Date</th><th className="end"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{blogs.map(blog => <tr key={blog._id}>
          <td><div className="adm-post"><div className="adm-thumb">{blog.image ? <img src={imageSrc(blog.image)} alt="" loading="lazy" /> : <BookOpen size={16} />}</div><div><span className="admin-cell-primary clamp">{blog.title}</span><span className="admin-cell-secondary clamp">{blog.excerpt}</span></div></div></td>
          <td>{blog.published ? <StatusPill tone="positive">Published</StatusPill> : <StatusPill tone="neutral">Draft</StatusPill>}</td>
          <td><span className="admin-cell-secondary">{formatDate(blog.createdAt)}</span></td>
          <td className="end"><div className="adm-row-actions end">
            {blog.published && <a className="admin-icon-button" href={`/blog/${blog.slug}`} target="_blank" rel="noreferrer" aria-label={`View ${blog.title} on the blog`} title="View on blog"><ArrowUpRight size={15} /></a>}
            <button className="admin-icon-button" aria-label={`Edit article ${blog.title}`} title="Edit" onClick={() => onEdit(blog)}><Pencil size={15} /></button>
            <button className="admin-icon-button danger" aria-label={`Delete article ${blog.title}`} title="Delete" onClick={() => onDelete(blog)}><Trash2 size={15} /></button>
          </div></td>
        </tr>)}</tbody>
      </table></div> : <EmptyState icon={BookOpen} title="No posts yet" text="Write about recipes, sourcing or how Ceylon cinnamon is made." action={!editor.open && <button className="admin-button secondary" onClick={onNew}>Write your first post</button>} />}
    </section>
  </div>;
}
