// DemoAlert.jsx
// Alert component for the demo mode.

// Import third-party components.
import { Alert } from 'react-bootstrap';

export const DemoAlert = () =>
{
  
  return (
    <Alert variant='primary'>
      This is a static demo. Project data is a snapshot from December 20, 2026, and does not update live.
    </Alert>
  );
}
