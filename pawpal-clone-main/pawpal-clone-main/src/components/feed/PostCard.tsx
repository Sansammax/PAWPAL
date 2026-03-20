import type { FC } from 'react';
import { Card, CardHeader, CardContent, Avatar, IconButton, Box, Typography, TextField, Stack, Fade, Menu, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { MoreVert, FavoriteBorder, Favorite, ChatBubbleOutline, Send, BookmarkBorder, Delete } from '@mui/icons-material';
import { useAuth } from '@/contexts/AuthContext';
import { toggleLike, addComment, deletePost } from '@/lib/posts';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface PostCardProps {
  header: {
    userAvatar: string;
    username: string;
    location?: string;
    timestamp: string;
  };
  content: {
    images: string[];
  };
  engagement: {
    likeCount: number;
    caption: string;
    hashtags: string[];
    commentCount?: number;
  };
  postId?: string;
  postUserId?: string;
  likedByMe?: boolean;
  comments?: Array<{
    id: string;
    userId: string;
    text: string;
    createdAt: Date;
  }>;
}

export const PostCard: FC<PostCardProps> = ({ header, content, engagement, postId, postUserId, likedByMe, comments = [] }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const firstImage = content.images[0];
  const [imgSrc, setImgSrc] = useState(firstImage || '');
  const fallback = 'https://placekitten.com/800/800';
  const [likedAnim, setLikedAnim] = useState(false);
  // Local counters to always reflect interactions instantly (even for demo posts)
  const [localLiked, setLocalLiked] = useState(Boolean(likedByMe));
  const [localLikeCount, setLocalLikeCount] = useState<number>(engagement.likeCount || 0);
  const [localCommentCount, setLocalCommentCount] = useState<number>(engagement.commentCount || 0);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const isPostOwner = user?.uid === postUserId;

  useEffect(() => {
    setLocalLiked(Boolean(likedByMe));
  }, [likedByMe]);
  useEffect(() => {
    setLocalLikeCount(engagement.likeCount || 0);
    setLocalCommentCount(engagement.commentCount || 0);
  }, [engagement.likeCount, engagement.commentCount]);
  const share = async () => {
    const url = window.location.origin + '/post?id=' + (postId || '');
    const text = engagement.caption || 'Check out this post on PawPal';
    try {
      if (navigator.share) {
        await navigator.share({ title: 'PawPal', text, url });
      } else {
        await navigator.clipboard.writeText(url);
        alert('Link copied to clipboard');
      }
    } catch {}
  };

  const handleDeletePost = async () => {
    if (!postId || String(postId).startsWith('demo-')) {
      alert('Cannot delete demo posts');
      setDeleteDialogOpen(false);
      setMenuAnchor(null);
      return;
    }

    try {
      // Optimistically remove from feed
      queryClient.setQueryData<any>(['feed'], (old) => {
        if (!Array.isArray(old)) return old;
        return old.filter((p) => p.id !== postId);
      });
      await deletePost(postId);
      setDeleteDialogOpen(false);
      setMenuAnchor(null);
    } catch (error) {
      // Revert on error
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      alert('Failed to delete post');
      setDeleteDialogOpen(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader
          avatar={<Avatar src={header.userAvatar}>{header.username.charAt(0)}</Avatar>}
          action={
            <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)}>
              <MoreVert />
            </IconButton>
          }
          title={header.username}
          subheader={`${header.location ? header.location + ' • ' : ''}${header.timestamp}`}
        />
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
        >
          {isPostOwner && (
            <MenuItem onClick={() => { setMenuAnchor(null); setDeleteDialogOpen(true); }} sx={{ color: 'error.main' }}>
              <Delete sx={{ mr: 1, fontSize: 18 }} /> Delete Post
            </MenuItem>
          )}
          <MenuItem onClick={() => { setMenuAnchor(null); share(); }}>
            Share
          </MenuItem>
        </Menu>

        <Box
          sx={{ position: 'relative', width: '100%', bgcolor: 'grey.100', aspectRatio: '1 / 1' }}
          onDoubleClick={async () => {
            if (!postId || !user?.uid) return;
            if (!localLiked) {
              setLikedAnim(true);
              setTimeout(() => setLikedAnim(false), 800);
            }
            // optimistic like on double-tap
            setLocalLiked(!localLiked);
            setLocalLikeCount((c) => (localLiked ? Math.max(0, c - 1) : c + 1));
            queryClient.setQueryData<any>(['feed'], (old) => {
              if (!Array.isArray(old)) return old;
              return old.map((p) =>
                p.id === postId
                  ? { ...p, likes: localLiked ? p.likes.filter((id: string) => id !== user!.uid) : [...p.likes, user!.uid] }
                  : p
              );
            });
            if (!String(postId).startsWith('demo-')) {
              try {
                await toggleLike(postId, user.uid, Boolean(localLiked));
              } catch (e) {
                // revert on error
                queryClient.invalidateQueries({ queryKey: ['feed'] });
                setLocalLiked(Boolean(likedByMe));
                setLocalLikeCount(engagement.likeCount || 0);
              }
            }
          }}
        >
          <Box
            component="img"
            src={imgSrc || fallback}
            alt="post"
            loading="lazy"
            crossOrigin="anonymous"
            onError={() => setImgSrc(fallback)}
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <Fade in={likedAnim} timeout={{ enter: 100, exit: 700 }}>
            <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Favorite sx={{ fontSize: 96, color: 'rgba(255,255,255,0.9)', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }} />
            </Box>
          </Fade>
        </Box>

        <CardContent sx={{ pt: 1 }}>
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton
              size="small"
              onClick={async () => {
                if (!postId || !user?.uid) return;
                // optimistic update
                setLocalLiked(!localLiked);
                setLocalLikeCount((c) => (localLiked ? Math.max(0, c - 1) : c + 1));
                queryClient.setQueryData<any>(['feed'], (old) => {
                  if (!Array.isArray(old)) return old;
                  return old.map((p) =>
                    p.id === postId
                      ? { ...p, likes: localLiked ? p.likes.filter((id: string) => id !== user.uid) : [...p.likes, user.uid] }
                      : p
                  );
                });
                if (!String(postId).startsWith('demo-')) {
                  try {
                    await toggleLike(postId, user.uid, Boolean(localLiked));
                  } catch {
                    queryClient.invalidateQueries({ queryKey: ['feed'] });
                    setLocalLiked(Boolean(likedByMe));
                    setLocalLikeCount(engagement.likeCount || 0);
                  }
                }
              }}
              color={localLiked ? 'error' : 'default'}
            >
              {localLiked ? <Favorite /> : <FavoriteBorder />}
            </IconButton>
            <IconButton size="small"><ChatBubbleOutline /></IconButton>
            <IconButton size="small" onClick={share}><Send /></IconButton>
            <Box flexGrow={1} />
            <IconButton size="small"><BookmarkBorder /></IconButton>
          </Box>

          <Typography variant="body2" sx={{ mt: 1 }}>
            <strong>{localLikeCount.toLocaleString()} likes</strong>
            <> · <strong>{localCommentCount.toLocaleString()} comments</strong></>
          </Typography>

          {engagement.caption && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {engagement.caption} {engagement.hashtags.map((t) => `#${t}`).join(' ')}
            </Typography>
          )}

          {/* Display comments */}
          {comments.length > 0 && (
            <Box sx={{ mt: 1, maxHeight: 150, overflowY: 'auto' }}>
              {comments.slice(0, 3).map((comment) => (
                <Typography key={comment.id} variant="body2" sx={{ mt: 0.5 }}>
                  <strong>{comment.userId}</strong> {comment.text}
                </Typography>
              ))}
              {comments.length > 3 && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                  View all {comments.length} comments
                </Typography>
              )}
            </Box>
          )}

          {postId && (
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <TextField
                size="small"
                placeholder="Add a comment..."
                fullWidth
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={async (e) => {
                  if (e.key === 'Enter' && commentText.trim() && user?.uid) {
                    const text = commentText.trim();
                    // optimistic update
                    setLocalCommentCount((c) => c + 1);
                    queryClient.setQueryData<any>(['feed'], (old) => {
                      if (!Array.isArray(old)) return old;
                      return old.map((p) =>
                        p.id === postId
                          ? {
                              ...p,
                              comments: [
                                ...p.comments,
                                { id: 'temp-' + Date.now(), userId: user.uid, text, likes: [], replies: [], createdAt: new Date() },
                              ],
                            }
                          : p
                      );
                    });
                    if (!String(postId).startsWith('demo-')) {
                      try {
                        await addComment(postId, user.uid, text);
                      } catch {
                        queryClient.invalidateQueries({ queryKey: ['feed'] });
                        setLocalCommentCount(engagement.commentCount || 0);
                      }
                    }
                    setCommentText('');
                  }
                }}
              />
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Post?</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this post? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeletePost} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default PostCard;


