import React, { useRef, useState } from 'react';
import { Container, TextField, MenuItem, Stack, Button, Card, CardContent, Typography, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { uploadImages } from '@/lib/storage';
import { createAdoption } from '@/lib/adoptions';

export default function NewAdoptionPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'dog' | 'cat' | 'other'>('dog');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'unknown'>('unknown');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const submit = async () => {
    if (!user?.uid) return alert('Please sign in');
    if (!name.trim()) return alert('Name is required');
    setLoading(true);
    try {
      let photoUrl: string | undefined = undefined;
      if (file) {
        const urls = await uploadImages(user.uid, [file]);
        photoUrl = urls[0];
      }
      await createAdoption({ name, species, age, gender, description, location, contact, photoUrl, ownerId: user.uid });
      navigate('/adopt');
    } catch (e: any) {
      alert(e.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 2 }}>List a Pet for Adoption</Typography>
          <Stack spacing={2}>
            <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <TextField label="Species" select value={species} onChange={(e) => setSpecies(e.target.value as any)}>
              <MenuItem value="dog">Dog</MenuItem>
              <MenuItem value="cat">Cat</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField label="Age" value={age} onChange={(e) => setAge(e.target.value)} />
              <TextField label="Gender" select value={gender} onChange={(e) => setGender(e.target.value as any)}>
                <MenuItem value="male">Male</MenuItem>
                <MenuItem value="female">Female</MenuItem>
                <MenuItem value="unknown">Unknown</MenuItem>
              </TextField>
            </Stack>
            <TextField label="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
            <TextField label="Contact Email" value={contact} onChange={(e) => setContact(e.target.value)} />
            <TextField label="Description" value={description} onChange={(e) => setDescription(e.target.value)} multiline minRows={3} />
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <Box>
              <Button variant="outlined" onClick={() => inputRef.current?.click()}>Upload Photo</Button>
              {file && <Typography variant="caption" sx={{ ml: 1 }}>{file.name}</Typography>}
            </Box>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={submit} disabled={loading}>{loading ? 'Saving...' : 'Create Listing'}</Button>
              <Button variant="text" onClick={() => navigate('/adopt')}>Cancel</Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}





