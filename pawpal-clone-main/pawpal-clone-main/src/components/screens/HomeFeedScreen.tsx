import React from 'react';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  IconButton,
  Fab,
  Grid,
  Button,
} from '@mui/material';
import {
  Add as AddIcon,
  FavoriteRounded,
  ChatRounded,
  ShareRounded,
  MoreVert as MoreVertIcon,
  Pets as PetsIcon,
  Home as HomeIcon,
  Search as SearchIcon,
  AddBox as AddBoxIcon,
  Map as MapIcon,
  Person as PersonIcon,
  SmartToy as SmartToyIcon,
} from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Feed } from '@/components/feed/Feed';
import { StoriesBar } from '@/components/stories/StoriesBar';
import { StoryViewer } from '@/components/stories/StoryViewer';

// Mock data for demonstration
const mockPosts = [
  {
    id: 1,
    userAvatar: '',
    userName: 'Sarah Johnson',
    timeAgo: '2 hours ago',
    content: '🐕 Meet Charlie! This sweet golden retriever is looking for his forever home. He loves playing fetch and is great with kids!',
    image: '',
    likes: 24,
    comments: 8,
    shares: 3,
  },
  {
    id: 2,
    userAvatar: '',
    userName: 'Animal Rescue Center',
    timeAgo: '4 hours ago',
    content: '🆘 URGENT: We need foster homes for these adorable kittens. Can you help? Even temporary fostering makes a huge difference!',
    image: '',
    likes: 42,
    comments: 15,
    shares: 12,
  },
  {
    id: 3,
    userAvatar: '',
    userName: 'Mike Wilson',
    timeAgo: '6 hours ago',
    content: '✅ SUCCESS STORY: Luna found her forever home! Thank you to everyone who shared her story. The power of community! 💕',
    image: '',
    likes: 156,
    comments: 28,
    shares: 45,
  },
];

export const HomeFeedScreen = () => {
  const { user } = useAuth();
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyIndex, setStoryIndex] = useState(0);
  const navigate = useNavigate();

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      {/* Welcome Header */}
      {/* <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome to PawPal! 🐾
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Connect with pet lovers, share rescue stories, and help save lives
        </Typography>
      </Box> */}

      {/* Stories */}
      <StoriesBar
        stories={[
          { id: '0', name: 'Sarah', avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=160&auto=format&fit=crop' },
          { id: '1', name: 'Rescue', avatarUrl: 'https://images.unsplash.com/photo-1507149833265-60c372daea22?q=80&w=160&auto=format&fit=crop' },
          { id: '2', name: 'Mike', avatarUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=160&auto=format&fit=crop' },
          { id: '3', name: 'Club', avatarUrl: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=160&auto=format&fit=crop' },
        ]}
        onStoryPress={(id) => {
          setStoryIndex(Number(id) || 0);
          setStoryOpen(true);
        }}
        onAddStory={() => {
          // TODO: Implement story upload
          alert('Story upload coming soon!');
        }}
      />

      {/* User Welcome Card */}
      <Card sx={{ mb: 4, background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)' }}>
        <CardContent sx={{ color: 'white' }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
              <PetsIcon />
            </Avatar>
            <Box>
              <Typography variant="h6">
                Hello, {user?.displayName || user?.email?.split('@')[0] || 'Friend'}!
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Ready to make a difference in a pet's life today?
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Feed Posts */}
      <Feed />

      {/* Feature Links removed per request */}

      {/* AI Chat FAB */}
      

      {/* Add Post FAB */}
      <Fab
        color="primary"
        sx={{
          position: 'fixed',
          bottom: 84,
          right: 16,
          bgcolor: 'info.main',
          '&:hover': {
            bgcolor: 'info.dark',
          }
        }}
        onClick={() => navigate('/AI')}
      >
        <SmartToyIcon />
      </Fab>

      {/* Bottom Navigation moved to global AppLayout */}

      {/* Story Viewer */}
      <StoryViewer
        open={storyOpen}
        startIndex={storyIndex}
        stories={[
          { id: '0', mediaUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1600&auto=format&fit=crop', durationMs: 3500, userName: 'Sarah Johnson' },
          { id: '1', mediaUrl: 'https://images.unsplash.com/photo-1507149833265-60c372daea22?q=80&w=1600&auto=format&fit=crop', durationMs: 3500, userName: 'Rescue Center' },
          { id: '2', mediaUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=1600&auto=format&fit=crop', durationMs: 3500, userName: 'Mike Wilson' },
          { id: '3', mediaUrl: 'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=1600&auto=format&fit=crop', durationMs: 3500, userName: 'Pet Lovers Club' },
        ]}
        onClose={() => setStoryOpen(false)}
      />
    </Container>
  );
};