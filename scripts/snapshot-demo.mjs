// snapshot-demo.mjs
// Crawls the running backend and writes static demo fixtures under public/demo.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const API_URL = process.env.DEMO_API_URL ?? 'http://localhost:3000';
const ROOT = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const OUT = join( ROOT, 'public', 'demo' );

const graphql = async query =>
{
  const res = await fetch( `${ API_URL }/query`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        {
          query: `query GetData { ${ query } }`,
          operationName: 'GetData'
        }
      )
    }
  );

  if ( !res.ok ) throw new Error( `GraphQL ${ res.status }: ${ query }` );

  const payload = await res.json();
  if ( payload.errors ) throw new Error( JSON.stringify( payload.errors ) );

  return payload.data;
};

const rest = async ( path, headers = {}, asBuffer = false ) =>
{
  const res = await fetch( `${ API_URL }${ path }`, { headers } );

  if ( !res.ok && res.status !== 202 ) throw new Error( `${ path } ${ res.status }` );

  if ( asBuffer ) return Buffer.from( await res.arrayBuffer() );

  return res.json();
};

const saveJson = async ( relativePath, data ) =>
{
  const filePath = join( OUT, relativePath );
  await mkdir( dirname( filePath ), { recursive: true } );
  await writeFile( filePath, `${ JSON.stringify( data, null, 2 ) }\n` );
};

const saveBinary = async ( relativePath, data ) =>
{
  const filePath = join( OUT, relativePath );
  await mkdir( dirname( filePath ), { recursive: true } );
  await writeFile( filePath, data );
};

const collectBlobs = ( tree, prefix = '' ) =>
{
  const blobs = [];

  for ( const entry of Object.values( tree ?? {} ) )
  {
    const path = prefix ? `${ prefix }/${ entry.name }` : entry.name;

    if ( entry.type === 'Tree' ) blobs.push( ...collectBlobs( entry.tree, path ) );
    else blobs.push( path );
  }

  return blobs;
};

const queries = project => (
  {
    explore: `projects( page: 1 filter: { keyword: "" } ) { id description images { background logo } language lastUpdated name { display original } url }`,
    exploreSearch: `projects( page: 1 filter: { keyword: "${ project }" } ) { id description images { background logo } language lastUpdated name { display original } url }`,
    project: `projects( page: 1 filter:{ keyword: "${ project }" } ) { id description defaultBranch { hash name } branchCount tagCount commitCount images { background logo } issueCount language name { display original } technologies url } branches( page: 1 project: "${ project }" ) { name } tags( page: 1 project: "${ project }" ) { name }`,
    projectInspector: `projects( page: 1 filter:{ keyword:"${ project }" } ) { id description defaultBranch { hash name } branchCount tagCount commitCount images { background logo } issueCount language name { display original } technologies url } branches( page: 1 project: "${ project }" ) { name } tags( page: 1 project: "${ project }" ) { name }`,
    branches: `projects ( page: 1 filter: { keyword: "${ project }" } ) { images { logo } name { original } defaultBranch { name } issueCount } branches( page: 0 project: "${ project }" ) { hash aheadbehind { ahead behind } name date }`,
    tags: `projects ( page: 1 filter: { keyword:"${ project }" } ) { images { logo } name { original } defaultBranch { name } tagCount issueCount } tags( page: 1 project: "${ project }" ) { hash name date message }`,
    commits: `projects ( page: 1 filter: { keyword: "${ project }" } ) { images { logo } name { original } defaultBranch { name } commitCount issueCount } branches( page: 1 project: "${ project }" ) { name } commits( page: 1 project: "${ project }" ) { hash date message } tags( page: 1 project: "${ project }" ) { name }`,
    issues: `projects ( page: 1 filter: { keyword:"${ project }" } ) { images { logo } issueCount name { original } } issues( page: 1 filter: { project:"${ project }" } ) { date labels number status title id }`,
    commitInspector: `projects( page: 1 filter:{ keyword: "${ project }" } ) { id images { logo } issueCount name { original } } branches( page: 1 project: "${ project }" ) { name } tags( page: 1 project: "${ project }" ) { name }`
  }
);

const main = async () =>
{
  await mkdir( OUT, { recursive: true } );

  const explore = await graphql( queries( 'nanobot' ).explore );
  const projects = explore.projects ?? [];

  if ( projects.length === 0 ) throw new Error( 'No projects returned by the backend.' );

  await saveJson( 'graphql/explore.json', explore );

  const manifest =
  {
    capturedAt: new Date().toISOString(),
    apiUrl: API_URL,
    projects: []
  };

  for ( const project of projects )
  {
    const name = project.name.original;
    const q = queries( name );

    await saveJson( `graphql/${ name }-explore.json`, await graphql( q.exploreSearch ) );
    const projectPage = await graphql( q.project );
    await saveJson( `graphql/${ name }.json`, projectPage );
    await saveJson( `graphql/${ name }-inspector.json`, await graphql( q.projectInspector ) );
    await saveJson( `graphql/${ name }-branches.json`, await graphql( q.branches ) );
    await saveJson( `graphql/${ name }-tags.json`, await graphql( q.tags ) );
    await saveJson( `graphql/${ name }-commits.json`, await graphql( q.commits ) );
    await saveJson( `graphql/${ name }-issues.json`, await graphql( q.issues ) );
    await saveJson( `graphql/${ name }-commit-inspector.json`, await graphql( q.commitInspector ) );

    const branches = ( await graphql( `branches( page: 0 project: "${ name }" ) { hash name }` ) ).branches ?? [];
    const tags = ( await graphql( `tags( page: 0 project: "${ name }" ) { hash name }` ) ).tags ?? [];
    const commits = ( await graphql( `commits( page: 0 project: "${ name }" ) { hash }` ) ).commits ?? [];

    for ( const tag of tags )
    {
      await saveJson(
        `graphql/${ name }-release-${ tag.name }.json`,
        await graphql( `projects ( page: 1 filter: { keyword: "${ name }" } ) { images { logo } name { original } defaultBranch { name } issueCount } release ( project: "${ name }" reference: "${ tag.name }" ) { date hash message }` )
      );
    }

    const refs = new Set(
      [
        ...branches.flatMap( branch => [ branch.name, branch.hash ] ),
        ...tags.flatMap( tag => [ tag.name, tag.hash ] ),
        ...commits.map( commit => commit.hash )
      ]
    );

    for ( const ref of refs )
    {
      const tree = await rest( '/get-files', { Project: name, Reference: ref } );
      await saveJson( `trees/${ name }/${ ref }.json`, tree );

      const important = await rest( '/get-importantfiles', { Project: name, Reference: ref } );
      await saveJson( `important/${ name }/${ ref }.json`, important );

      for ( const blob of collectBlobs( tree ) )
      {
        const content = await rest( '/get-content', { Project: name, Reference: ref, Path: blob } );
        await saveJson( `content/${ name }/${ ref }/${ blob }.json`, content );
      }

      for ( const extension of [ 'zip', 'tar.gz' ] )
      {
        const archive = await rest(
          '/get-archive',
          { Project: name, Reference: ref, Extension: extension },
          true
        );
        await saveBinary( `archives/${ name }-${ ref }.${ extension }`, archive );
      }
    }

    for ( const commit of commits )
    {
      const detail = await rest( '/get-commit', { Project: name, Reference: commit.hash } );
      await saveJson( `commits/${ name }/${ commit.hash }.json`, detail );
    }

    for ( const imagePath of [ project.images.logo, project.images.background ] )
    {
      const filename = imagePath.split( '/' ).pop();
      const image = await rest( `/uploads/${ filename }`, {}, true );
      await saveBinary( `uploads/${ filename }`, image );
    }

    manifest.projects.push(
      {
        name,
        display: project.name.display,
        defaultBranch: projectPage.projects[ 0 ].defaultBranch,
        branchCount: branches.length,
        tagCount: tags.length,
        commitCount: commits.length,
        branches: branches.map( branch => branch.name ),
        tags: tags.map( tag => tag.name ),
        commits: commits.map( commit => commit.hash )
      }
    );
  }

  await saveJson( 'manifest.json', manifest );
  console.log( `Wrote demo snapshots to ${ OUT }` );
};

main().catch( error =>
{
  console.error( error );
  process.exit( 1 );
} );
