import React from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';

export const AppLayout: React.FC = () => {
  return (
    <Box sx={{ pb: 9 }}>
      <Outlet />
      <BottomNav />
    </Box>
  );
};

export default AppLayout;


