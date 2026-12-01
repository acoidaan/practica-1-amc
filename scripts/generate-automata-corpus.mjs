import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDirectory = join(projectRoot, 'src/app/features/practice-2/examples');
const targetDirectory = join(projectRoot, 'public/automata');

await rm(targetDirectory, { recursive: true, force: true });
await mkdir(targetDirectory, { recursive: true });

const filenames = (await readdir(sourceDirectory))
  .filter((filename) => filename.endsWith('.txt'))
  .sort((left, right) => left.localeCompare(right, 'es'));

const entries = [];
for (const filename of filenames) {
  const sourcePath = join(sourceDirectory, filename);
  const source = await readFile(sourcePath, 'utf8');
  const expectation = filename.startsWith('invalido-') ? 'invalid' : 'valid';
  await cp(sourcePath, join(targetDirectory, filename));
  entries.push({
    filename,
    expectation,
    automatonType: /^TIPO:\s*(AFD|AFND)/m.exec(source)?.[1] ?? null,
  });
}

const validNames = entries
  .filter(({ expectation }) => expectation === 'valid')
  .map(({ filename }) => `- ${filename}`)
  .join('\n');
const invalidNames = entries
  .filter(({ expectation }) => expectation === 'invalid')
  .map(({ filename }) => `- ${filename}`)
  .join('\n');

const readme = `CORPUS DE PRUEBAS — PRÁCTICA 2 AMC
===================================

Los ficheros válidos cubren AFD, AFND, destinos múltiples, ciclos lambda,
estado muerto implícito y símbolos escapados. Los ficheros cuyo nombre empieza
por "invalido-" deben ser rechazados con un diagnóstico legible.

FICHEROS VÁLIDOS
----------------
${validNames}

FICHEROS INVÁLIDOS
------------------
${invalidNames}

Formato completo y resultados esperados:
https://practica-1-amc.vercel.app/documentacion/practica-2/corpus.html
`;

await writeFile(join(targetDirectory, 'README.txt'), readme, 'utf8');
await writeFile(
  join(targetDirectory, 'manifest.json'),
  `${JSON.stringify(entries, null, 2)}\n`,
  'utf8',
);

console.log(`Corpus de autómatas generado: ${entries.length} ficheros.`);
