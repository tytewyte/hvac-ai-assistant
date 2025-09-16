import React, { useRef, useState } from 'react';
import { Button, ButtonProps } from '@mui/material';

interface MatrixSparkButtonProps extends ButtonProps {
  children: React.ReactNode;
  sparkColor?: string;
  sparkSize?: number;
}

interface Spark {
  id: number;
  x: number;
  y: number;
  size: number;
}

const MatrixSparkButton: React.FC<MatrixSparkButtonProps> = ({
  children,
  sparkColor = '#00ff41',
  sparkSize = 20,
  onClick,
  className = '',
  ...props
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const sparkId = useRef(0);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) {
      onClick(event);
    }

    // Create spark effect
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const newSpark: Spark = {
        id: sparkId.current++,
        x,
        y,
        size: sparkSize,
      };

      setSparks((prev) => [...prev, newSpark]);

      // Remove spark after animation completes
      setTimeout(() => {
        setSparks((prev) => prev.filter((spark) => spark.id !== newSpark.id));
      }, 600);
    }
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <Button
        ref={buttonRef}
        onClick={handleClick}
        className={`matrix-button ${className}`}
        {...props}
      >
        {children}
      </Button>
      
      {/* Spark animations */}
      {sparks.map((spark) => (
        <div
          key={spark.id}
          className="spark"
          style={{
            left: spark.x - spark.size / 2,
            top: spark.y - spark.size / 2,
            width: spark.size,
            height: spark.size,
            backgroundColor: sparkColor,
          }}
        />
      ))}
    </div>
  );
};

export default MatrixSparkButton;