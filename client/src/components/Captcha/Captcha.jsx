import React from 'react';
import { Turnstile } from '@marsidev/react-turnstile';

const Captcha = ({ action, onToken, resetKey = 0 }) => {
  return (
    <Turnstile
      key={resetKey}
      siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
      options={{
        action,
        theme: 'auto',
        size: 'normal',
      }}
      onSuccess={(token) => {
        onToken(token);
      }}
      onExpire={() => {
        onToken(null);
      }}
      onError={() => {
        onToken(null);
      }}
    />
  );
};

export default Captcha;