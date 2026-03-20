import React from 'react';
import { Box, Button, Typography, Alert, CircularProgress } from '@mui/material';

interface PublishPostProps {
  onPublish?: () => void;
  isLoading?: boolean;
  error?: string | null;
}

export const PublishPost: React.FC<PublishPostProps> = ({ onPublish, isLoading, error }) => {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6">Ready to share?</Typography>
      {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
      <Button 
        variant="contained" 
        color="primary" 
        sx={{ mt: 2 }} 
        onClick={onPublish}
        disabled={isLoading}
        fullWidth
      >
        {isLoading ? <CircularProgress size={24} /> : 'Publish'}
      </Button>
    </Box>
  );
};

export default PublishPost;


