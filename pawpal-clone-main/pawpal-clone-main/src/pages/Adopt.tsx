import React, { useEffect } from 'react';
import { Container, Grid, Card, CardMedia, CardContent, Typography, Chip, Stack, Button, Box } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAdoptions, markAdopted, type AdoptionListing } from '@/lib/adoptions';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function AdoptPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['adoptions'], queryFn: () => fetchAdoptions(60) });

  useEffect(() => {
    // future: subscribe to live updates
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5">Adopt a Friend</Typography>
        <Button variant="contained" onClick={() => navigate('/adopt/new')}>List a Pet</Button>
      </Stack>

      <Grid container spacing={2}>
        {(data && data.length ? data : sample()).map((p: AdoptionListing) => (
          <Grid item xs={12} sm={6} md={4} key={p.id || p.name + Math.random()}>
            <Card>
              <CardMedia
                component="img"
                height="200"
                image={p.photoUrl || 'https://placekitten.com/800/600'}
                onError={(e: any) => (e.currentTarget.src = 'https://placekitten.com/800/600')}
              />
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="h6">{p.name}</Typography>
                  <Chip label={p.species} size="small" color="primary" />
                </Stack>
                {p.location && (
                  <Typography variant="body2" color="text.secondary">{p.location}</Typography>
                )}
                {p.description && (
                  <Typography variant="body2" sx={{ mt: 1 }}>{p.description}</Typography>
                )}
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  {p.age && <Chip label={p.age} size="small" />}
                  {p.gender && <Chip label={p.gender} size="small" />}
                </Stack>
                <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                  <Button
                    variant="contained"
                    disabled={Boolean(p.adoptedBy)}
                    onClick={async () => {
                      if (!user?.uid || !p.id) return alert('Sign in required');
                      await markAdopted(p.id, user.uid);
                      queryClient.invalidateQueries({ queryKey: ['adoptions'] });
                    }}
                  >
                    {p.adoptedBy ? 'Adopted' : 'Adopt'}
                  </Button>
                  {p.contact && (
                    <Button variant="outlined" href={`mailto:${p.contact}`}>Contact</Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

function sample(): AdoptionListing[] {
  return [
    { name: 'Buddy', species: 'dog', age: '2y', gender: 'male', description: 'Playful and friendly', location: 'City Shelter', photoUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1600&auto=format&fit=crop', ownerId: 'demo' },
    { name: 'Mittens', species: 'cat', age: '1y', gender: 'female', description: 'Calm and cuddly', location: 'Rescue Center', photoUrl: 'https://images.unsplash.com/photo-1517423440428-a5a00ad493e8?q=80&w=1600&auto=format&fit=crop', ownerId: 'demo' },
    { name: 'Rocky', species: 'dog', age: '3y', gender: 'male', description: 'Loves long walks', location: 'Foster Home', photoUrl: 'https://images.unsplash.com/photo-1596495578065-8b5e3b3b0ab1?q=80&w=1600&auto=format&fit=crop', ownerId: 'demo' },
  ];
}





