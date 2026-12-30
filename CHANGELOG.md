# Changelog

## 0.2.0

This version finds names that earlier versions skipped, so a check that passed before can now fail.

- Lines inside a quoted value of several lines, such as a private key, are no longer read as names. Before, part of such a value could be printed as a missing name.
- Names with dots, hyphens or a leading digit, and lines written `NAME: value`, are now compared. dotenv loads them, but they were skipped without a message.
- Files with old Mac line endings are read line by line.
- A UTF-16 file now stops the command. Before, two such files passed with "0 variables OK".
- `--env` or `--example` without a file name, and a folder in place of a file, now give a clear message.
- The homepage is now https://env-example-drift.vijaymisal.tech.

## 0.1.6

- README follows the package standard: default badge style, License and Support sections.

## 0.1.5

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 0.1.2

- Expanded API documentation and documented limitations.

## 0.1.0

- Documented package metadata and release baseline.
