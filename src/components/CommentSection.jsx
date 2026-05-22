import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Image as ImageIcon, X, Send, Eye, ChevronDown, ChevronUp, 
  SquarePen, Trash2, ThumbsUp, MessageSquare, CheckCircle2 
} from 'lucide-react';

const API = '/api';
const MAX_FILE_SIZE = 500 * 1024; // 500KB

const Spoiler = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={`spoiler-box ${isOpen ? 'open' : ''}`}>
      <button 
        type="button" 
        className="spoiler-toggle" 
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(!isOpen); }}
      >
        <span>Spoiler</span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {isOpen && <div className="spoiler-content">{children}</div>}
    </div>
  );
};

const parseContent = (text) => {
  if (!text) return null;
  const parts = [];
  const regex = /\[spoiler\]([\s\S]*?)\[\/spoiler\]/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    parts.push(<Spoiler key={match.index}>{match[1]}</Spoiler>);
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
};

const CommentItem = ({ 
  comment, 
  user, 
  authFetch, 
  onDelete, 
  onUpdate, 
  onReply, 
  replies = [], 
  isReply = false 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [liking, setLiking] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [postingReply, setPostingReply] = useState(false);
  const [localLikes, setLocalLikes] = useState(comment.likes || []);
  const [showReplies, setShowReplies] = useState(false);
  const replyInputRef = useRef(null);
  const editInputRef = useRef(null);

  const hasLiked = user && localLikes.includes(user._id);

  const handleLike = async () => {
    if (!user) return alert('LOGIN DULU DAWGG');
    if (liking) return;
    setLiking(true);
    try {
      const res = await authFetch(`${API}/comments/${comment._id}/like`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) setLocalLikes(data.likes);
    } catch (err) { console.error(err); }
    finally { setLiking(false); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editContent.trim() || updating) return;
    setUpdating(true);
    const success = await onUpdate(comment._id, editContent);
    if (success) setIsEditing(false);
    setUpdating(false);
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyContent.trim() || postingReply) return;
    setPostingReply(true);
    // Always use the root parent for nesting, but mention the specific user
    const success = await onReply(comment.parent || comment._id, replyContent);
    if (success) {
      setReplyContent('');
      setIsReplying(false);
      setShowReplies(true);
    }
    setPostingReply(false);
  };

  const startReplying = () => {
    if (!user) return alert('LOGIN DULU DAWGG');
    const username = comment.user?.username || 'User Dihapus';
    const mention = `@${username} `;
    setReplyContent(mention);
    setIsReplying(!isReplying);
    
    if (!isReplying) {
      setTimeout(() => {
        if (replyInputRef.current) {
          replyInputRef.current.focus();
          replyInputRef.current.setSelectionRange(mention.length, mention.length);
        }
      }, 50);
    }
  };

  const startEditing = () => {
    setIsEditing(true);
    setTimeout(() => {
      if (editInputRef.current) {
        editInputRef.current.focus();
        editInputRef.current.setSelectionRange(editContent.length, editContent.length);
      }
    }, 50);
  };

  const isEditable = () => {
    if (!user) return false;
    if (user.role === 'admin') return true; // Admin can always edit
    if (!comment.user || user._id !== comment.user._id) return false;
    
    const oneHour = 3600000;
    const timeDiff = Date.now() - new Date(comment.createdAt).getTime();
    return timeDiff < oneHour;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Baru';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Baru';
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.max(0, Math.floor(diffMs / 1000));
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);

    if (diffSec < 60) return `${diffSec} s`;
    if (diffMin < 60) return `${diffMin} m`;
    if (diffHr < 24) return `${diffHr} h`;
    return `${diffDays} d`;
  };

  const renderContent = (content) => {
    const mentionRegex = /^(@\w+)\s/;
    const match = content.match(mentionRegex);
    if (match) {
      const mention = match[1];
      const remainingText = content.substring(mention.length);
      return (
        <>
          <span className="comment-mention">{mention}</span>
          {parseContent(remainingText)}
        </>
      );
    }
    return parseContent(content);
  };

  return (
    <div className={`comment-item-wrapper ${isReply ? 'reply' : ''}`}>
      <div className="comment-item">
        <div style={{ position: 'relative' }}>
          <img 
            src={comment.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.user?.username || 'U')}&background=8b5cf6&color=fff&bold=true`} 
            alt={comment.user?.username || 'User'} 
            className="comment-avatar"
          />
        </div>
        <div className="comment-content">
          <div className="comment-header">
            <span className="comment-author">{comment.user?.username || 'User Dihapus'}</span>
            <span className="comment-date">{formatDate(comment.createdAt)}</span>
          </div>

          {isEditing ? (
            <form onSubmit={handleUpdate} className="edit-form">
              <textarea 
                ref={editInputRef}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                disabled={updating}
              ></textarea>
              <div className="edit-actions">
                <button type="button" className="comment-tool-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setEditContent(editContent + '[spoiler][/spoiler]'); }}>
                  <Eye size={14} /> Spoiler
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className="edit-cancel" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsEditing(false); }}>Batal</button>
                  <button type="submit" className="edit-save" disabled={updating || !editContent.trim()}>
                    {updating ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              <div className="comment-text">
                {renderContent(comment.content)}
              </div>
              {comment.image && (
                <div className="comment-attached-image">
                  <img src={comment.image} alt="Komentar" loading="lazy" onClick={() => window.open(comment.image, '_blank')} />
                </div>
              )}
              <div className="comment-footer">
                {isEditable() && (
                  <button 
                    type="button" 
                    className="comment-footer-btn icon" 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); startEditing(); }} 
                    title="Edit"
                  >
                    <SquarePen size={16} />
                  </button>
                )}
                
                {(user && (user.role === 'admin' || (comment.user && user._id === comment.user._id))) && (
                  <button 
                    type="button" 
                    className="comment-footer-btn icon delete" 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(comment._id); }} 
                    title="Hapus"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

                <button 
                  type="button"
                  className={`comment-footer-btn icon like ${hasLiked ? 'active' : ''}`} 
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleLike(); }}
                  disabled={liking}
                >
                  <ThumbsUp size={16} fill={hasLiked ? 'currentColor' : 'none'} />
                  <span className="like-count">{localLikes.length}</span>
                </button>
                
                <button 
                  type="button" 
                  className="comment-footer-btn reply-text" 
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); startReplying(); }}
                >
                  Reply
                </button>
              </div>
            </>
          )}

          {isReplying && (
            <form onSubmit={handleReplySubmit} className="reply-form">
              <textarea 
                ref={replyInputRef}
                placeholder="Balas komentar..."
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                disabled={postingReply}
              ></textarea>
              <div className="reply-form-actions">
                 <button type="button" className="comment-tool-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setReplyContent(replyContent + '[spoiler][/spoiler]'); }}>
                  <Eye size={14} /> Spoiler
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className="edit-cancel" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsReplying(false); }}>Batal</button>
                  <button type="submit" className="btn-primary" disabled={postingReply || !replyContent.trim()} style={{ padding: '4px 12px', fontSize: '12px' }}>
                    {postingReply ? 'Mengirim...' : 'Kirim'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {replies.length > 0 && !isReply && (
            <button 
              type="button" 
              className="toggle-replies-btn" 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowReplies(!showReplies); }}
            >
              {showReplies ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              <span>{replies.length} balasan</span>
            </button>
          )}
        </div>
      </div>
      
      {showReplies && replies.length > 0 && (
        <div className="replies-list">
          {replies.map(reply => (
            <CommentItem 
              key={reply._id} 
              comment={reply} 
              user={user} 
              authFetch={authFetch} 
              onDelete={onDelete} 
              onUpdate={onUpdate}
              onReply={onReply}
              isReply={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function CommentSection({ seriesId, chapterId }) {
  const { user, authFetch } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const fetchComments = async () => {
    try {
      const type = seriesId ? 'series' : 'chapter';
      const id = seriesId || chapterId;
      const res = await fetch(`${API}/comments/${type}/${id}`);
      const data = await res.json();
      if (res.ok) setComments(data);
    } catch (err) { console.error('Failed to fetch comments:', err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchComments(); }, [seriesId, chapterId]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE) return setError('Ukuran file maksimal 500KB');
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return alert('LOGIN DULU DAWGG');
    if (!content.trim() && !imageFile) return;
    setPosting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('content', content);
      if (seriesId) formData.append('seriesId', seriesId);
      if (chapterId) formData.append('chapterId', chapterId);
      if (imageFile) formData.append('image', imageFile);

      const res = await authFetch(`${API}/comments`, { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        setComments([data, ...comments]);
        setContent('');
        setImageFile(null);
        setImagePreview(null);
      } else setError(data.message);
    } catch (err) { setError('Gagal mengirim komentar.'); }
    finally { setPosting(false); }
  };

  const onUpdate = async (id, newContent) => {
    try {
      const res = await authFetch(`${API}/comments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent })
      });
      const data = await res.json();
      if (res.ok) {
        setComments(comments.map(c => c._id === id ? data : c));
        return true;
      }
      alert(data.message);
    } catch (err) { alert('Gagal update.'); }
    return false;
  };

  const onDelete = async (id) => {
    if (!window.confirm('Hapus komentar ini?')) return;
    try {
      const res = await authFetch(`${API}/comments/${id}`, { method: 'DELETE' });
      if (res.ok) setComments(comments.filter(c => c._id !== id && c.parent !== id));
      else { const data = await res.json(); alert(data.message); }
    } catch (err) { alert('Gagal hapus.'); }
  };

  const onReply = async (parentId, replyContent) => {
    try {
      const formData = new FormData();
      formData.append('content', replyContent);
      if (seriesId) formData.append('seriesId', seriesId);
      if (chapterId) formData.append('chapterId', chapterId);
      formData.append('parentId', parentId);

      const res = await authFetch(`${API}/comments`, { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        setComments([...comments, data]);
        return true;
      }
      alert(data.message);
    } catch (err) { alert('Gagal balas.'); }
    return false;
  };

  const topLevelComments = comments.filter(c => !c.parent);
  const getReplies = (parentId) => comments.filter(c => c.parent === parentId).sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));

  return (
    <div className="comment-section widget">
      <h3 className="widget-title">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        Komentar ({comments.length})
      </h3>

      {user ? (
        <form onSubmit={handleSubmit} className="comment-form">
          <div className="comment-input-wrapper">
            <textarea
              placeholder="Tulis komentar..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={posting}
            ></textarea>
            {imagePreview && (
              <div className="comment-image-preview">
                <img src={imagePreview} alt="Preview" />
                <button type="button" className="remove-preview" onClick={() => {setImageFile(null); setImagePreview(null);}}>
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {error && <p className="comment-error">{error}</p>}
          
          <div className="comment-form-footer">
            <div className="comment-form-tools">
              <button type="button" className="comment-tool-btn" onClick={() => fileInputRef.current.click()} disabled={posting}>
                <ImageIcon size={18} /><span>Gambar/GIF</span>
              </button>
              <button type="button" className="comment-tool-btn" onClick={() => setContent(content + '[spoiler][/spoiler]')} disabled={posting}>
                <Eye size={18} /><span>Spoiler</span>
              </button>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" style={{ display: 'none' }} />
            <button type="submit" className="btn-primary" disabled={posting || (!content.trim() && !imageFile)}>
              {posting ? 'Mengirim...' : <><Send size={16} /> Kirim</>}
            </button>
          </div>
        </form>
      ) : (
        <div className="comment-login-prompt">
          <p>Silakan <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Login</Link> untuk memberikan komentar.</p>
        </div>
      )}

      <div className="comment-list">
        {loading ? (
          <p className="text-center" style={{ padding: '20px' }}>Memuat komentar...</p>
        ) : topLevelComments.length > 0 ? (
          topLevelComments.map(comment => (
            <CommentItem 
              key={comment._id} 
              comment={comment} 
              user={user} 
              authFetch={authFetch} 
              onDelete={onDelete} 
              onUpdate={onUpdate}
              onReply={onReply}
              replies={getReplies(comment._id)}
            />
          ))
        ) : (
          <p className="comment-empty">Belum ada komentar. Jadi yang pertama!</p>
        )}
      </div>

      <style>{`
        .comment-section { margin-top: 24px; }
        .comment-form {
          margin-bottom: 24px; display: flex; flex-direction: column; gap: 12px;
          background: var(--bg-secondary); padding: 16px; border-radius: var(--radius); border: 1px solid var(--border);
        }
        .comment-input-wrapper { display: flex; flex-direction: column; gap: 12px; }
        .comment-form textarea {
          min-height: 60px; resize: vertical; background: transparent; border: none; padding: 0; font-size: 15px; color: #fff;
        }
        .comment-image-preview { position: relative; width: fit-content; border-radius: 8px; overflow: hidden; border: 1px solid var(--border); }
        .comment-image-preview img { max-height: 150px; display: block; }
        .remove-preview {
          position: absolute; top: 4px; right: 4px; background: rgba(0,0,0,0.6); color: white; border-radius: 50%;
          width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;
        }
        .comment-form-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 12px; border-top: 1px solid var(--border); }
        .comment-form-tools { display: flex; align-items: center; gap: 16px; }
        .comment-tool-btn { display: flex; align-items: center; gap: 6px; color: var(--text-secondary); font-size: 13px; font-weight: 600; }
        .comment-tool-btn:hover { color: var(--accent); }
        .btn-primary {
          background: var(--accent); color: white; padding: 8px 16px; border-radius: var(--radius);
          font-weight: 700; font-size: 14px; display: flex; align-items: center; gap: 8px;
        }
        .comment-error { color: #ef4444; font-size: 13px; font-weight: 500; }
        .comment-login-prompt { background: var(--bg-secondary); padding: 16px; border-radius: var(--radius); text-align: center; margin-bottom: 24px; border: 1px dashed var(--border); }
        
        .comment-list { display: flex; flex-direction: column; gap: 24px; }
        .comment-item-wrapper { display: flex; flex-direction: column; gap: 12px; }
        .comment-item-wrapper.reply { margin-left: 52px; padding-top: 8px; }
        .comment-item { display: flex; gap: 12px; }
        .comment-avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; flex-shrink: 0; background: var(--bg-secondary); border: 2px solid rgba(139, 92, 246, 0.2); }
        .verified-badge { position: absolute; bottom: 0; right: 0; background: #fff; border-radius: 50%; padding: 0px; }
        
        .comment-content { flex: 1; min-width: 0; }
        .comment-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
        .comment-author { font-weight: 800; font-size: 16px; color: #8b5cf6; }
        .comment-date { font-size: 13px; color: var(--text-muted); opacity: 0.8; }
        
        .comment-text {
          font-size: 14px; color: #fff; line-height: 1.6; word-break: break-word; white-space: pre-wrap; margin-bottom: 4px;
        }
        .comment-mention { color: #8b5cf6; font-weight: 700; margin-right: 6px; }
        
        .comment-footer { display: flex; align-items: center; gap: 20px; margin-top: 10px; }
        .comment-footer-btn.icon {
          display: flex; align-items: center; gap: 6px; color: #fff; opacity: 0.8; transition: all 0.2s;
        }
        .comment-footer-btn.icon:hover { opacity: 1; transform: scale(1.1); }
        .comment-footer-btn.icon.delete { color: #ff3e3e; }
        .comment-footer-btn.icon.like.active { color: #8b5cf6; opacity: 1; }
        .like-count { font-size: 13px; font-weight: 600; margin-left: -2px; }
        
        .comment-footer-btn.reply-text {
          font-size: 14px; font-weight: 700; color: #fff; transition: opacity 0.2s;
        }
        .comment-footer-btn.reply-text:hover { opacity: 0.8; }
        
        .toggle-replies-btn {
          margin-top: 12px; display: flex; align-items: center; gap: 8px;
          color: #8b5cf6; font-size: 14px; font-weight: 700; transition: opacity 0.2s;
        }
        .toggle-replies-btn:hover { opacity: 0.8; }
        
        .reply-form { margin-top: 12px; background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px; border: 1px solid var(--border); }
        .reply-form textarea { width: 100%; min-height: 50px; background: transparent; border: none; color: #fff; font-size: 14px; margin-bottom: 8px; }
        .reply-form-actions { display: flex; justify-content: space-between; align-items: center; }

        /* Spoiler Styles */
        .spoiler-box { background: #1f1f29; border-radius: 8px; margin: 8px 0; border: 1px solid var(--border); overflow: hidden; width: fit-content; min-width: 100px; max-width: 100%; }
        .spoiler-toggle { padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; gap: 16px; font-weight: 800; font-size: 15px; color: #fff; width: 100%; }
        .spoiler-toggle:hover { background: rgba(255, 255, 255, 0.05); }
        .spoiler-content { padding: 0 14px 14px 14px; font-size: 14px; color: var(--text-secondary); animation: slideDown 0.2s ease-out; word-break: break-word; }
        @keyframes slideDown { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }

        .comment-attached-image { margin-top: 8px; border-radius: 8px; overflow: hidden; width: fit-content; max-width: 100%; border: 1px solid var(--border); }
        .comment-attached-image img { max-height: 300px; max-width: 100%; display: block; }
        
        .edit-form { margin-top: 8px; display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 8px; }
        .edit-form textarea { background: transparent; border: 1px solid var(--border); border-radius: 4px; padding: 8px; color: #fff; font-size: 14px; min-height: 60px; }
        .edit-actions { display: flex; justify-content: space-between; align-items: center; }
        .edit-save { background: var(--accent); color: white; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 700; }
        .edit-cancel { color: var(--text-muted); font-size: 12px; font-weight: 600; }
        
        .comment-empty { text-align: center; color: var(--text-muted); padding: 20px 0; font-style: italic; }

        @media (max-width: 600px) {
          .comment-item-wrapper.reply { margin-left: 20px; }
          .comment-footer { gap: 14px; }
          .comment-form, .reply-form { padding: 12px; }
          .comment-avatar { width: 36px; height: 36px; }
          .comment-author { font-size: 14px; }
          .comment-text { font-size: 13px; }
        }

        @media (max-width: 480px) {
          .comment-tool-btn span { display: none; }
          .comment-form-tools { gap: 12px; }
          .comment-form-footer, .reply-form-actions { gap: 8px; }
          .comment-footer { gap: 10px; }
          .comment-footer-btn.reply-text { font-size: 13px; }
          .like-count { font-size: 12px; }
        }
      `}</style>
    </div>
  );
}
