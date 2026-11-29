/* global require, module */
/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS browser entry */
'use client'

require('./dist/style.css')
module.exports = require('./dist/index.cjs')
