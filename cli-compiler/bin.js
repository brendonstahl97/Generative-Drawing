#!/usr/bin/env node

const { main } = require('./index.js');

// Entry point for the compile-js command
main().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
});
