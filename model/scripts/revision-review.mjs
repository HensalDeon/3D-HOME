// Embed the under-stair sheet and the original front photograph.
import {readFile,writeFile} from 'node:fs/promises';
await writeFile('src/revision-assets.json',JSON.stringify({
 stairReview:'data:image/png;base64,'+(await readFile('../drawings/compact-v4/06-dining-under-stair.png')).toString('base64'),
 facadeReference:'data:image/jpeg;base64,'+(await readFile('references/front-original.jpeg')).toString('base64')
}));
