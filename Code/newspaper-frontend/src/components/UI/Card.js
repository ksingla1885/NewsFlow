import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const Card = ({ 
  children, 
  className = '', 
  hover = true, 
  glow = false, 
  glowColor = 'cyan',
  ...props 
}) => {
  const glowClasses = {
    cyan: 'hover:shadow-neon-cyan',
    purple: 'hover:shadow-neon-purple',
    blue: 'hover:shadow-neon-blue',
  };

  return (
    <motion.div
      whileHover={hover ? { y: -2, scale: 1.02 } : {}}
      transition={{ duration: 0.2 }}
      className={clsx(
        'bg-white dark:bg-dark-card rounded-xl border border-gray-200 dark:border-dark-border shadow-sm transition-all duration-300',
        hover && 'hover:shadow-lg',
        glow && glowClasses[glowColor],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
