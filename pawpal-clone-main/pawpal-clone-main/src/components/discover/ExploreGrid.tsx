import React from 'react';
import { Grid, Box } from '@mui/material';

export const ExploreGrid: React.FC = () => {
  const items: string[] = [
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1543852786-1cf6624b9987?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541592553160-82008b127ccb?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1508672019048-805c876b67e2?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1507149833265-60c372daea22?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1555685812-4b7432b4b8c2?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1558944351-c6ae88f7f98e?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1537151625747-768eb6cf92b6?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=800&auto=format&fit=crop',
  ];
  return (
    <Grid container spacing={0.5} sx={{ p: 1 }}>
      {items.map((src, i) => (
        <Grid item xs={4} key={i}>
          <Box component="img" src={src} alt="explore" onError={(e: any) => (e.currentTarget.src = 'https://placekitten.com/800/800')} sx={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 1 }} />
        </Grid>
      ))}
    </Grid>
  );
};

export default ExploreGrid;


