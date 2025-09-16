import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { Code, Palette } from '@mui/icons-material';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle: React.FC = () => {
  const { isMatrixTheme, toggleMatrixTheme } = useTheme();

  return (
    <Tooltip title={isMatrixTheme ? "Switch to normal theme" : "Switch to Matrix theme"}>
      <IconButton
        onClick={toggleMatrixTheme}
        color="inherit"
        sx={{
          border: isMatrixTheme ? '2px solid #00ff41' : '2px solid transparent',
          borderRadius: '50%',
          transition: 'all 0.3s ease',
          '&:hover': {
            backgroundColor: isMatrixTheme ? 'rgba(0, 255, 65, 0.1)' : 'rgba(0, 0, 0, 0.1)',
            transform: 'scale(1.1)',
          },
        }}
      >
        {isMatrixTheme ? (
          <Code sx={{ color: '#00ff41', fontSize: 24 }} />
        ) : (
          <Palette sx={{ fontSize: 24 }} />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;