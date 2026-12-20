// getContent.js
// Makes an asyncronous petition to the backend specified in the environment variables to get a file
// content.

import axios from 'axios';
import { getHeader, isDemoMode, loadDemoJson, resolveDemoReference } from './demo';

export const getContent = async headers =>
{
  if ( isDemoMode() )
  {
    const project = getHeader( headers, 'Project' );
    const reference = await resolveDemoReference( project, getHeader( headers, 'Reference' ) );
    const path = getHeader( headers, 'Path' );

    return loadDemoJson( `content/${ project }/${ reference }/${ path }.json` );
  }

  // API route.
  const url = `${ import.meta.env.VITE_API_URL }/get-content`;

  // API petition.
  const res = await axios.get( url, { headers: { ...headers } } );

  return res.data;
}
