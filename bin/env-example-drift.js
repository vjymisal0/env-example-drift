#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import path from 'node:path';

function help() {
  console.log(`Usage: env-example-drift [--example .env.example] [--env .env]\n\nFails when .env and .env.example have different variable names. Values are ignored.`);
}

function parseArgs(argv) {
  const args = { example: '.env.example', env: '.env' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (arg !== '--example' && arg !== '--env') throw new Error(`unknown argument: ${arg}`);
    const file = argv[++i];
    if (!file) throw new Error(`${arg} needs a file name`);
    args[arg.slice(2)] = file;
  }
  return args;
}

async function readText(file) {
  let text;
  try {
    text = await readFile(path.resolve(file), 'utf8');
  } catch (error) {
    if (error.code === 'EISDIR') throw new Error(`${file} is a folder, not a file`);
    throw error;
  }
  // UTF-16, as Windows PowerShell 5.1 writes with >, has a zero byte in most characters.
  if (text.includes('\0')) throw new Error(`${file} is not UTF-8 text. It may be UTF-16: save it as UTF-8`);
  return text;
}

// Returns where a quoted value ends, or "start" if the value has no quotes around it.
// As in dotenv, only a comment may follow the closing quote, and a value that ends in
// an escaped quote, such as "C:\dir\", is closed by it when nothing else closes it.
function endOfQuotes(text, start) {
  const quote = text[start];
  if (!quote || !'\'"`'.includes(quote)) return start;
  let end = start;
  for (let at = text.indexOf(quote, start + 1); at !== -1; at = text.indexOf(quote, at + 1)) {
    const rest = /[^\S\n]*(.?)/y;
    rest.lastIndex = at + 1;
    const next = rest.exec(text)[1];
    if (next === '' || next === '#') end = at + 1;
    if (text[at - 1] !== '\\') break;
  }
  return end;
}

// Reads names the way dotenv does. Lines inside a quoted value are not names.
function keys(text) {
  const found = new Set();
  const lines = text.replace(/\r\n?/g, '\n');
  const name = /^[^\S\n]*(?:export[^\S\n]+)?([\w.-]+)(?:[^\S\n]*=|:(?=\s))[^\S\n]*/gm;
  for (let match = name.exec(lines); match; match = name.exec(lines)) {
    found.add(match[1]);
    name.lastIndex = endOfQuotes(lines, name.lastIndex);
  }
  return found;
}

function difference(left, right) {
  return [...left].filter((key) => !right.has(key)).sort();
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    help();
    process.exit(0);
  }

  const [exampleText, envText] = await Promise.all([
    readText(args.example),
    readText(args.env),
  ]);

  const exampleKeys = keys(exampleText);
  const envKeys = keys(envText);
  const missingInEnv = difference(exampleKeys, envKeys);
  const missingInExample = difference(envKeys, exampleKeys);

  if (missingInEnv.length || missingInExample.length) {
    if (missingInEnv.length) console.error(`Missing in ${args.env}: ${missingInEnv.join(', ')}`);
    if (missingInExample.length) console.error(`Missing in ${args.example}: ${missingInExample.join(', ')}`);
    process.exit(1);
  }

  console.log(`env-example-drift: ${exampleKeys.size} variable${exampleKeys.size === 1 ? '' : 's'} OK`);
} catch (error) {
  console.error(`env-example-drift: ${error.message}`);
  process.exit(1);
}
