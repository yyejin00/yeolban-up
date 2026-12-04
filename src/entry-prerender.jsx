import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
export const render = () => {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
};
