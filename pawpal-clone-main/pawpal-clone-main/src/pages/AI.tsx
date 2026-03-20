import React from 'react';
import { Container, Box, Typography } from '@mui/material';
import { AIHelper } from '@/components/ai/AIHelper';

export default function AIPage() {
  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5">AI Message Helper</Typography>
        <Typography variant="body2" color="text.secondary">Get caption ideas, outreach messages, and tips.</Typography>
      </Box>
      <AIHelper />
    </Container>
  );
}





