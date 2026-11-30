#!/usr/bin/env node
// Script to publish CLI to NPM (via npm trusted publishing / OIDC).
// Exits successfully without publishing if the current version is already on npm.
// @ts-check

const { readFileSync } = require("fs")
const { spawnSync } = require("child_process")
const manifestPath = "./package.json"

publishToNpm()

function publishToNpm() {
  const { name, version } = getPackageJson()

  if (isVersionPublished(name, version)) {
    console.log(`${name}@${version} is already published. Skipping.`)
    return
  }

  console.log(`Publishing ${name}@${version} to NPM (latest)...`)
  run("npm", ["publish", "--provenance", "--access", "public"])
}

/** @param {string} command @param {string[]} args */
function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

/** @param {string} name @param {string} version */
function isVersionPublished(name, version) {
  const result = spawnSync(
    "npm",
    ["view", `${name}@${version}`, "version", "--silent"],
    { encoding: "utf-8" },
  )
  // `npm view` exits non-zero (E404) when the version does not exist.
  return result.status === 0 && result.stdout.trim() === version
}

function getPackageJson() {
  return JSON.parse(readFileSync(manifestPath, "utf8"))
}
