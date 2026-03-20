import React from 'react';
import { BottomNavigation as MBottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import { Home, Explore, AddBox, Map, Person } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const routeIndex = React.useMemo(() => {
    const p = location.pathname;
    if (p.startsWith('/discover')) return 1;
    if (p.startsWith('/post')) return 2;
    if (p.startsWith('/map')) return 3;
    if (p.startsWith('/profile')) return 4;
    return 0;
  }, [location.pathname]);

  const [value, setValue] = React.useState<number>(routeIndex);

  React.useEffect(() => {
    setValue(routeIndex);
  }, [routeIndex]);

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
    switch (newValue) {
      case 0:
        navigate('/');
        break;
      case 1:
        navigate('/discover');
        break;
      case 2:
        navigate('/post');
        break;
      case 3:
        navigate('/map');
        break;
      case 4:
        navigate('/profile');
        break;
      default:
        navigate('/');
    }
  };

  return (
    <Paper
      sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }}
      elevation={3}
      component="footer"
    >
      <MBottomNavigation value={value} onChange={handleChange} showLabels>
        <BottomNavigationAction label="Home" icon={<Home />} />
        <BottomNavigationAction label="Discover" icon={<Explore />} />
        <BottomNavigationAction label="Post" icon={<AddBox />} />
        <BottomNavigationAction label="Map" icon={<Map />} />
        <BottomNavigationAction label="Profile" icon={<Person />} />
      </MBottomNavigation>
    </Paper>
  );
};

export default BottomNav;
