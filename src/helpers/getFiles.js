// getFiles.js
// Makes an asyncronous petition to the backend specified in the environment variables to get a file
// tree.

import axios from 'axios';
import { getHeader, isDemoMode, loadDemoJson, resolveDemoReference } from './demo';

// Backend request.
export const getFiles = async headers =>
{
  if ( isDemoMode() )
  {
    const project = getHeader( headers, 'Project' );
    const reference = await resolveDemoReference( project, getHeader( headers, 'Reference' ) );

    return loadDemoJson( `trees/${ project }/${ reference }.json` );
  }

  const url = `${ import.meta.env.VITE_API_URL }/get-files`;

  const res = await axios.get( url, { headers: { ...headers } } );

  return res.data;
}
