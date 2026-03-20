import React, { useState } from 'react';
import { Box, Card, CardContent, TextField, Button, Stack, Typography, CircularProgress } from '@mui/material';
import { askAssistant } from '@/lib/ai';

export const AIHelper: React.FC = () => {
  const [input, setInput] = useState('Suggest a heartwarming caption for a pet adoption post.');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setAnswer('');
    try {
      const reply = await askAssistant([
        { role: 'system', content: 'You are a friendly assistant helping with pet rescue and community engagement.' },
        { role: 'user', content: input },
      ]);
      setAnswer(reply);
    } catch (e: any) {
      setAnswer(e.message || 'Failed to get response.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6">AI Message Helper</Typography>
          <TextField
            multiline
            minRows={2}
            placeholder="Ask for caption ideas, outreach messages, or tips..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Box>
            <Button variant="contained" onClick={send} disabled={loading}>
              {loading ? <CircularProgress size={20} /> : 'Ask AI'}
            </Button>
          </Box>
          {!!answer && (
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {answer}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default AIHelper;


