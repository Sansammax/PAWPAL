import React, { useMemo, useRef, useState } from 'react';
import { Box, Stepper, Step, StepLabel, Button, Stack, Typography, TextField, Chip, Grid, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { CameraView } from '@/components/post-creation/CameraView';
import { PhotoEditor } from '@/components/post-creation/PhotoEditor';
import { PostComposer } from '@/components/post-creation/PostComposer';
import { LocationTagger } from '@/components/post-creation/LocationTagger';
import { PublishPost } from '@/components/post-creation/PublishPost';
import { uploadImages } from '@/lib/storage';
import { createPost } from '@/lib/posts';
import { useAuth } from '@/contexts/AuthContext';
import { useMutation } from '@tanstack/react-query';

const steps = ['Select', 'Edit', 'Caption', 'Location', 'Publish'];

export default function PostPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [filters, setFilters] = useState({ brightness: 100, contrast: 100, saturation: 100 });
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [location, setLocation] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);

  const processImageWithFilters = async (file: File): Promise<Blob> => {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    await new Promise((res) => (img.onload = res));
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`;
    ctx.drawImage(img, 0, 0);
    return await new Promise((resolve) => canvas.toBlob((b) => resolve(b as Blob), 'image/jpeg', 0.9));
  };

  const { mutateAsync, isLoading } = useMutation({
    mutationFn: async () => {
      if (!user?.uid) throw new Error('You must be logged in.');
      if (files.length === 0) throw new Error('Please select at least one image.');
      if (caption.trim().length === 0) throw new Error('Please add a caption.');
      // Apply filters to first image for now
      const processed: File[] = [];
      for (const f of files) {
        const blob = await processImageWithFilters(f);
        processed.push(new File([blob], f.name.replace(/\.[^.]+$/, '') + '-edited.jpg', { type: 'image/jpeg' }));
      }
      const urls = await uploadImages(user.uid, processed);
      const id = await createPost({ userId: user.uid, images: urls, caption, hashtags, location });
      return id;
    },
    onSuccess: () => navigate('/'),
    onError: (e: any) => setError(e.message || 'Failed to publish'),
  });

  const handleNext = () => setActiveStep((s) => Math.min(s + 1, steps.length - 1));
  const handleBack = () => setActiveStep((s) => Math.max(s - 1, 0));

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>Create new post</Typography>
      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
        {steps.map((label) => (
          <Step key={label}><StepLabel>{label}</StepLabel></Step>
        ))}
      </Stepper>

      <Box sx={{ minHeight: 280 }}>
        {activeStep === 0 && (
          <Box>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            <Button variant="outlined" onClick={() => fileInputRef.current?.click()}>Select photos</Button>
            <Grid container spacing={1} sx={{ mt: 1 }}>
              {previews.map((src, idx) => (
                <Grid item xs={4} key={idx}>
                  <Box component="img" src={src} alt="preview" sx={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', borderRadius: 1 }} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
        {activeStep === 1 && (
          <PhotoEditor
            previewUrl={previews[0]}
            brightness={filters.brightness}
            contrast={filters.contrast}
            saturation={filters.saturation}
            onChange={setFilters}
          />
        )}
        {activeStep === 2 && (
          <Box>
            <TextField
              fullWidth
              multiline
              minRows={3}
              placeholder="Write a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
            <TextField
              fullWidth
              placeholder="Add hashtags separated by spaces (e.g., rescue adoption)"
              value={hashtags.join(' ')}
              onChange={(e) => setHashtags(e.target.value.split(/\s+/).filter(Boolean))}
              sx={{ mt: 1 }}
            />
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              {hashtags.map((h) => <Chip key={h} label={`#${h}`} />)}
            </Stack>
          </Box>
        )}
        {activeStep === 3 && <LocationTagger />}
        {activeStep === 4 && (
          <Box>
            <PublishPost onPublish={() => mutateAsync()} isLoading={isLoading} error={error} />
          </Box>
        )}
      </Box>

      <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
        <Button disabled={activeStep === 0} onClick={handleBack}>Back</Button>
        {activeStep < steps.length - 1 && (
          <Button variant="contained" onClick={handleNext}>Next</Button>
        )}
      </Stack>
    </Box>
  );
}


