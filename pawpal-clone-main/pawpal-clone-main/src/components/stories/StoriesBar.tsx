import type { FC } from 'react';
import { Box, Avatar, Typography, Stack, IconButton } from '@mui/material';
import { Add } from '@mui/icons-material';
import { useAuth } from '@/contexts/AuthContext';

export interface StoryItem {
  id: string;
  name: string;
  avatarUrl?: string;
}

interface StoriesBarProps {
  stories?: StoryItem[];
  onStoryPress?: (storyId: string) => void;
  onAddStory?: () => void;
}

export const StoriesBar: FC<StoriesBarProps> = ({ stories, onStoryPress, onAddStory }) => {
  const { user } = useAuth();
  const items = stories || Array.from({ length: 8 }).map((_, i) => ({ id: String(i), name: `Story ${i + 1}` }));

  return (
    <Box sx={{ display: 'flex', overflowX: 'auto', pb: 1, mb: 2, gap: 2 }}>
      {/* Add Story Button */}
      {user && (
        <Stack alignItems="center" spacing={0.5} sx={{ minWidth: 64 }}>
          <Box sx={{ position: 'relative' }}>
            <Avatar
              src={user.photoURL || undefined}
              sx={{ width: 56, height: 56, border: '2px solid', borderColor: 'grey.400' }}
            >
              {user.displayName?.charAt(0) || user.email?.charAt(0)}
            </Avatar>
            <IconButton
              onClick={onAddStory}
              size="small"
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                bgcolor: 'primary.main',
                color: 'white',
                border: '2px solid white',
                width: 20,
                height: 20,
                '&:hover': { bgcolor: 'primary.dark' }
              }}
            >
              <Add sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
          <Typography variant="caption" color="text.secondary" noWrap>
            Your Story
          </Typography>
        </Stack>
      )}
      {items.map((s) => (
        <Stack key={s.id} alignItems="center" spacing={0.5} sx={{ minWidth: 64 }}>
          <Avatar
            src={s.avatarUrl}
            onClick={() => onStoryPress && onStoryPress(s.id)}
            sx={{ width: 56, height: 56, border: '2px solid', borderColor: 'secondary.main', cursor: onStoryPress ? 'pointer' : 'default' }}
          />
          <Typography variant="caption" color="text.secondary" noWrap>
            {s.name}
          </Typography>
        </Stack>
      ))}
    </Box>
  );
};

export default StoriesBar;


