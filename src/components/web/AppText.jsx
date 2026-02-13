import React from 'react';

const AppText = ({ children, weight = 'Regular', style, className = '', ...props }) => {
  const fontFamily = weight === 'Inter' ? 'Inter, sans-serif' : 
                     weight === 'SemiBold' ? 'Poppins, sans-serif' : 
                     weight === 'Bold' ? 'Poppins, sans-serif' : 
                     'Poppins, sans-serif';
  
  const fontWeight = weight === 'SemiBold' ? 600 : 
                     weight === 'Bold' ? 700 : 
                     weight === 'Medium' ? 500 : 400;

  return (
    <span 
      style={{ 
        fontFamily, 
        fontWeight, 
        ...style 
      }} 
      className={className}
      {...props}
    >
      {children}
    </span>
  );
};

export default AppText;


