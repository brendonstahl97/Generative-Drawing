#!/usr/bin/env node


// File generated with claude code
const fs = require('fs');
const path = require('path');
const Terser = require('uglify-js');

// Compiler state
const compiler = {
    files: {
        names: [],
        html: [],
        js: [],
        css: [],
        unsorted: []
    },
    output: '',
};

/**
 * Read all files from the input directory
 */
function readFiles(dirPath) {
    compiler.files = {
        names: [],
        html: [],
        js: [],
        css: [],
        unsorted: []
    };

    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
            // Recursively read subdirectories
            readFiles(fullPath);
        } else if (entry.isFile()) {
            const ext = entry.name.split('.').pop().toLowerCase();

            if (['html', 'htm'].includes(ext)) {
                compiler.files.html.push({
                    content: fs.readFileSync(fullPath, 'utf-8'),
                    ext: ext,
                    name: entry.name,
                    fullPath: fullPath
                });
            } else if (ext === 'js') {
                compiler.files.js.push({
                    content: fs.readFileSync(fullPath, 'utf-8'),
                    ext: ext,
                    name: entry.name,
                    fullPath: fullPath
                });
            } else if (ext === 'css') {
                compiler.files.css.push({
                    content: fs.readFileSync(fullPath, 'utf-8'),
                    ext: ext,
                    name: entry.name,
                    fullPath: fullPath
                });
            }
        }
    }
}

/**
 * Extract JavaScript filename from src attribute
 */
function extractFileNameJs(line) {
    const match = line.match(/src\s*=\s*["']([^"']+)["']/);
    if (match && match[1]) {
        const path = match[1];
        const basename = path.split(/[?#]/)[0].split('/').pop();
        return basename;
    }
    return null;
}

/**
 * Extract CSS filename from href attribute
 */
function extractFileNameCss(line) {
    const match = line.match(/href\s*=\s*["']([^"']+)["']/);
    if (match && match[1]) {
        const path = match[1];
        const basename = path.split(/[?#]/)[0].split('/').pop();
        return basename;
    }
    return null;
}

/**
 * Find and return local JS/CSS files by basename (case-insensitive)
 */
function findLocalFile(filesArray, basename, inputDir) {
    if (!filesArray || filesArray.length === 0) return null;

    // Also check for path-based matching
    for (const file of filesArray) {
        const fileName = path.basename(file.fullPath);
        const relativePath = path.relative(inputDir, file.fullPath);

        if (fileName.toLowerCase() === basename.toLowerCase()) {
            return file;
        }

        // Check if it's in a subdirectory with matching name
        if (file.fullPath.includes(path.join(inputDir, basename))) {
            return file;
        }
    }

    return null;
}

/**
 * Find the main HTML file (index.html or first html file)
 */
function findMainHtml() {
    const indexFile = compiler.files.html.find(f => {
        const basename = path.basename(f.name).toLowerCase();
        return basename === 'index.html' || basename === 'index.htm';
    });

    if (indexFile) {
        return indexFile;
    }

    // Return first html file if no index exists
    return compiler.files.html.length > 0 ? compiler.files.html[0] : null;
}

/**
 * Process and compile the HTML with inlined assets
 */
async function processAndCompile(inputDir, outputPath) {
    readFiles(inputDir);

    // Find main HTML file
    if (compiler.files.html.length === 0) {
        console.error('Error: No HTML files found in input directory.');
        process.exit(1);
    }

    const mainHtml = findMainHtml();
    console.log(`Using ${path.basename(mainHtml.name)} as the base HTML file.`);

    if (typeof mainHtml.content !== 'string') {
        console.error('Error: Could not load HTML content for processing.');
        process.exit(1);
    }

    const htmlLines = mainHtml.content.split(/\r?\n/);
    const outputHtmlLines = [];

    let currentJsBundleContents = [];
    let currentJsBundleFileNames = [];
    let currentJsBundleFirstLineIndex = -1;

    /**
     * Finalize and process JS bundle
     */
    async function finalizeJsBundle() {
        if (currentJsBundleContents.length > 0) {
            const combinedJs = currentJsBundleContents.join('\n;\n');
            let processedBundleContent = combinedJs;
            const shouldMinify = true; // CLI defaults to minified

            console.log(`[Compiler] Finalizing JS bundle of ${currentJsBundleFileNames.length} file(s): ${currentJsBundleFileNames.join(', ')}`);

            if (shouldMinify) {
                try {
                    const minifyResult = await Terser.minify(combinedJs, {
                        mangle: true,
                        compress: true,
                        output: { comments: false }
                    });

                    if (minifyResult && minifyResult.error) {
                        console.warn(`[Compiler] Terser error for bundle:`, minifyResult.error.message || minifyResult.error);
                        processedBundleContent = combinedJs; // Fall back to original
                    } else if (minifyResult && typeof minifyResult.code === 'string') {
                        processedBundleContent = minifyResult.code;
                        console.log(`[Compiler] Bundle minified. New length: ${processedBundleContent.length}`);
                    }
                } catch (e) {
                    console.error(`[Compiler] Exception during Terser.minify:`, e.message);
                    processedBundleContent = combinedJs; // Fall back to original
                }
            }

            outputHtmlLines.push('<script>\n' + processedBundleContent + '\n</script>');
        }

        currentJsBundleContents = [];
        currentJsBundleFileNames = [];
        currentJsBundleFirstLineIndex = -1;
    }

    /**
     * Process each line of the HTML file
     */
    for (let i = 0; i < htmlLines.length; i++) {
        const line = htmlLines[i];

        // Check for local JS script tags
        if (line.match(/<\s*script\s+[^>]*src\s*=\s*[^>]*>/i)) {
            const extractedBasename = extractFileNameJs(line);

            if (extractedBasename) {
                const jsFile = findLocalFile(compiler.files.js, extractedBasename, inputDir);

                if (jsFile) {
                    // Found local JS - add to current bundle
                    currentJsBundleContents.push(jsFile.content);
                    currentJsBundleFileNames.push(path.basename(jsFile.name));
                } else {
                    // External or missing JS - keep original tag
                    outputHtmlLines.push(line);
                }
            } else {
                // Unknown script tag format
                outputHtmlLines.push(line);
            }
        } else if (!currentJsBundleFirstLineIndex === -1) {
            // Not in a JS bundle, check for CSS link tags
            if (line.match(/<\s*link\s+[^>]*rel\s*=\s*["']stylesheet["'][^>]*>/i)) {
                const extractedCssBasename = extractFileNameCss(line);

                if (extractedCssBasename) {
                    const cssFile = findLocalFile(compiler.files.css, extractedCssBasename, inputDir);

                    if (cssFile) {
                        outputHtmlLines.push('<style>\n' + cssFile.content + '\n</style>');
                    } else {
                        // External or missing CSS - keep original tag
                        outputHtmlLines.push(line);
                    }
                } else {
                    // No href attribute found, treat as internal CSS
                    outputHtmlLines.push(line);
                }
            } else {
                outputHtmlLines.push(line);
            }
        } else {
            // First JS script tag encountered - start new bundle
            if (line.match(/<\s*script\s+[^>]*src\s*=\s*[^>]*>/i)) {
                currentJsBundleFirstLineIndex = i;
            }
            outputHtmlLines.push(line);
        }
    }

    // Finalize any pending JS bundle at the end of HTML
    await finalizeJsBundle();

    compiler.output = outputHtmlLines.join('\n');
    return compiler.output;
}

/**
 * Parse command line arguments (simple implementation without external deps)
 */
function parseArgs(args) {
    const options = {
        input: null,
        output: null,
        minify: false,
    };

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];

        if (arg.startsWith('--input=')) {
            options.input = arg.substring(8);
        } else if (arg.startsWith('-i=')) {
            options.input = arg.substring(4);
        } else if (arg === '-i' && args[i + 1]) {
            options.input = args[++i];
        } else if (arg.startsWith('--output=')) {
            options.output = arg.substring(8);
        } else if (arg.startsWith('-o=')) {
            options.output = arg.substring(4);
        } else if (arg === '-o' && args[i + 1]) {
            options.output = args[++i];
        } else if (arg === '--minify') {
            options.minify = true;
        } else if (arg === '-m') {
            options.minify = true;
        } else if (!arg.startsWith('-')) {
            // Positional argument for input directory
            if (!options.input) {
                options.input = arg;
            }
        }
    }

    return options;
}

/**
 * Convert relative path to absolute if needed
 */
function normalizePath(basePath, userPath, isDirectory = false) {
    const normalizedUserPath = path.resolve(userPath);

    // If the normalized path starts with basePath, it's relative to base
    if (basePath && !normalizedUserPath.startsWith(process.cwd()) && !path.isAbsolute(userPath)) {
        return normalizedUserPath;
    }

    return normalizedUserPath;
}

/**
 * Main entry point
 */
async function main() {
    const args = process.argv.slice(2);
    const options = parseArgs(args);

    console.log('=== JS/CSS/HTML Compiler CLI ===\n');

    // Handle working directory option (for relative paths)
    let cwd;
    if (options.workingDir || options.cd) {
        const workPath = normalizePath(null, options.workingDir || options.cd);
        process.chdir(workPath);
        cwd = workPath;
        console.log(`Changed working directory to: ${cwd}`);
    } else {
        cwd = process.cwd();
        console.log(`Working directory is: ${cwd}`);
    }

    // Validate input directory (accept relative paths)
    if (!options.input) {
        console.error('Error: No input directory specified.');
        console.error('Usage: node index.js <input-dir> [options]');
        console.error('\nPath Behavior:');
        console.error('  - Input/output paths can be absolute or relative to the working directory');
        console.error('  - Use -d/--dir=PATH to change working directory before processing');
        console.error('  - Relative paths are resolved from the current working directory\n');
        console.error('Options:');
        console.error('  -i, --input=<path>     Input directory path (required, can be relative)');
        console.error('  -o, --output=<path>    Output file path (can be relative or absolute)');
        console.error('  -d, --dir=<path>       Change working directory before processing');
        console.error('  -cd=<path>             Alias for --dir');
        console.error('  -m, --minify           Minify JavaScript (default: true)');
        process.exit(1);
    }

    // Resolve input path (supports relative paths from cwd)
    const inputDir = path.resolve(cwd, options.input);

    if (!fs.existsSync(inputDir)) {
        console.error(`Error: Input directory does not exist: ${inputDir}`);
        process.exit(1);
    }

    // Read files from input directory
    console.log(`Reading files from: ${inputDir}`);

    const entries = fs.readdirSync(inputDir, { withFileTypes: true });
    let fileCount = 0;
    let htmlCount = 0;

    for (const entry of entries) {
        const fullPath = path.join(inputDir, entry.name);

        if (entry.isDirectory()) {
            console.log(`  [DIR] ${entry.name}`);
        } else if (entry.isFile()) {
            fileCount++;
            const ext = entry.name.split('.').pop().toLowerCase();
            if (['html', 'htm'].includes(ext)) htmlCount++;
        }
    }

    console.log(`  Found ${fileCount} files, including ${htmlCount} HTML file(s)`);
    console.log('');

    // Process and compile
    const startTime = Date.now();
    const output = await processAndCompile(inputDir);
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`\n=== Compilation Complete (${elapsed}s) ===`);

    // Determine output path (supports relative paths from cwd)
    let outputPath;
    let outputDir, outputFilename;

    if (options.output) {
        outputPath = path.resolve(cwd, options.output);

        outputDir = path.dirname(outputPath);
        outputFilename = path.basename(outputPath);

        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
            console.log(`Created output directory: ${outputDir}`);
        }

        console.log(`\nOutput file: ${options.output}`);
    } else {
        // Default: create compiled-app.html in the input directory
        const defaultOutput = path.join(inputDir, 'compiled-app.html');
        fs.mkdirSync(path.dirname(defaultOutput), { recursive: true });
        outputPath = defaultOutput;

        outputFilename = 'compiled-app.html';

        console.log(`\nNo output file specified. Using default: compiled-app.html`);
    }

    // Write output file
    try {
        fs.writeFileSync(outputPath, output, 'utf8');

        console.log(`\nSuccess! Compiled file written to: ${outputPath}`);
        console.log(`File size: ${(output.length / 1024).toFixed(2)} KB`);
    } catch (err) {
        console.error(`Error writing output file: ${err.message}`);
        process.exit(1);
    }
}

// Run if this is the main module
if (require.main === module) {
    main().catch(err => {
        console.error('Fatal error:', err);
        process.exit(1);
    });
}

module.exports = { compiler, readFiles, extractFileNameJs, extractFileNameCss };
