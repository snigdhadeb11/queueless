import {readFileSync,writeFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const code=stripTypeScriptTypes(readFileSync('model.ts','utf8'))
writeFileSync('model.js','// Built from model.ts with Node 24\n'+code)
