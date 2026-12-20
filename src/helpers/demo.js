// demo.js
// Loads static snapshots from public/demo when VITE_DEMO is enabled.

export const isDemoMode = () => import.meta.env.VITE_DEMO === 'true';

export const getAssetUrl = path =>
{
  if ( !path ) return '';

  if ( isDemoMode() ) return `/demo/${ path }`;

  return `${ import.meta.env.VITE_API_URL }/${ path }`;
};

export const getHeader = ( headers, name ) =>
{
  const key = Object.keys( headers ?? {} ).find( entry => entry.toLowerCase() === name.toLowerCase() );

  return key ? headers[ key ] : undefined;
};

export const loadDemoJson = async path =>
{
  const res = await fetch( `/demo/${ path }` );

  if ( !res.ok ) throw new Error( `Missing demo snapshot: ${ path }` );

  return res.json();
};

export const loadDemoBlob = async path =>
{
  const res = await fetch( `/demo/${ path }` );

  if ( !res.ok ) throw new Error( `Missing demo snapshot: ${ path }` );

  return res.blob();
};

const readQuoted = ( query, key ) =>
{
  const match = query.match( new RegExp( `${ key }\\s*:\\s*"([^"]*)"` ) );

  return match ? match[ 1 ] : '';
};

const readNumber = ( query, key ) =>
{
  const match = query.match( new RegExp( `${ key }\\s*:\\s*(\\d+)` ) );

  return match ? match[ 1 ] : '';
};

const projectNameFromQuery = query =>
  readQuoted( query, 'keyword' ) || readQuoted( query, 'project' );

export const resolveDemoQuery = async query =>
{
  const normalized = query.replace( /\s+/g, ' ' ).trim();
  const project = projectNameFromQuery( normalized );

  if ( normalized.includes( 'lastUpdated' ) )
  {
    const page = readNumber( normalized, 'page' ) || '1';
    const keyword = readQuoted( normalized, 'keyword' ).toLowerCase();
    const explore = await loadDemoJson( 'graphql/explore.json' );

    if ( page !== '1' ) return { projects: [] };

    return {
      projects: ( explore.projects ?? [] ).filter( entry =>
      {
        if ( !keyword ) return true;

        return entry.name.original.toLowerCase().includes( keyword )
          || entry.name.display.toLowerCase().includes( keyword );
      } )
    };
  }

  if ( !project ) throw new Error( `Could not resolve demo project from query: ${ query }` );

  if ( normalized.includes( 'release' ) )
  {
    const reference = readQuoted( normalized, 'reference' );

    return loadDemoJson( `graphql/${ project }-release-${ reference }.json` );
  }

  if ( normalized.includes( 'richText' ) )
  {
    const issues = await loadDemoJson( `graphql/${ project }-issues.json` );
    const number = Number( readNumber( normalized, 'number' ) );

    return {
      projects: issues.projects,
      issues: ( issues.issues ?? [] ).filter( issue => issue.number === number )
    };
  }

  if ( normalized.includes( 'issues(' ) ) return loadDemoJson( `graphql/${ project }-issues.json` );

  if ( normalized.includes( 'commits(' ) )
  {
    const page = readNumber( normalized, 'page' ) || '1';
    const commits = await loadDemoJson( `graphql/${ project }-commits.json` );

    if ( page !== '1' ) return { ...commits, commits: [] };

    return commits;
  }

  if ( normalized.includes( 'aheadbehind' ) ) return loadDemoJson( `graphql/${ project }-branches.json` );

  if ( normalized.includes( 'branchCount' ) ) return loadDemoJson( `graphql/${ project }.json` );

  if ( normalized.includes( 'tagCount' ) ) return loadDemoJson( `graphql/${ project }-tags.json` );

  return loadDemoJson( `graphql/${ project }-commit-inspector.json` );
};

export const resolveDemoReference = async ( project, reference ) =>
{
  if ( reference ) return reference;

  const manifest = await loadDemoJson( 'manifest.json' );
  const entry = ( manifest.projects ?? [] ).find( item => item.name === project );

  return entry?.defaultBranch?.name ?? 'master';
};
