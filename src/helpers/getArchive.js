// getArchive.js
// Makes an asyncronous petition to the backend specified in the environment
// variables to get the project zipped file.

// Import third-party component.
import axios from 'axios';
import { getHeader, isDemoMode, loadDemoBlob, resolveDemoReference } from './demo';

// Backend request.
export const getArchive = async headers =>
{
  if ( isDemoMode() )
  {
    const project = getHeader( headers, 'Project' );
    const reference = await resolveDemoReference( project, getHeader( headers, 'Reference' ) );
    const extension = getHeader( headers, 'Extension' ) || 'zip';

    return loadDemoBlob( `archives/${ project }-${ reference }.${ extension }` );
  }

  const url = `${ import.meta.env.VITE_API_URL }/get-archive`;

  const res = await axios.get(
    url,
    {
      headers: { ...headers },
      responseType: 'blob'
    }
  );

  return res.data;
}
