import React from 'react';
import styles from './card.module.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: 'white' | 'pink' | 'yellow' | 'blue' | 'green' | 'orange';
  interactive?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, color = 'white', interactive = false, children, ...props }, ref) => {
    const classes = [
      styles.card,
      styles[color],
      interactive ? styles.interactive : '',
      className
    ].filter(Boolean).join(' ');

    return (
      <div ref={ref} className={classes} {...props}>
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
