#!/usr/bin/env node

import { exec } from 'child_process';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'fs';
import { extname, basename, resolve } from 'path';
import { formatHTML } from './parsedocformat.js';

function showUsage() {
    console.log(`
Usage: npm run parsedoc <path-to-doc> [options]

Example:
  npm run parsedoc ./document.docx
  npm run parsedoc "/path/to/my document.docx"
  npm run parsedoc ./document.docx -f
  
Options:
  -f    Generate only footnotes.html file (skip main HTML output)
  
Converts Word documents (.docx) to HTML using pandoc.
The output file will be named: <original-name>.html
All links will automatically include target="_blank" and rel="noopener noreferrer"
HTML will be automatically formatted with proper indentation and line breaks
With -f flag, only footnotes are extracted to footnotes.html
`);
}

function processLinksInHTML(htmlContent) {
    // Regular expression to find anchor tags and add target and rel attributes
    const linkRegex = /<a\s+([^>]*?)href\s*=\s*["']([^"']+)["']([^>]*?)>/gi;
    
    return htmlContent.replace(linkRegex, (match, beforeHref, url, afterHref) => {
        // Skip processing for footnote references and backlinks
        const isFootnoteRef = /class\s*=\s*["'][^"']*footnote-ref[^"']*["']/.test(beforeHref + afterHref);
        const isFootnoteBack = /class\s*=\s*["'][^"']*footnote-back[^"']*["']/.test(beforeHref + afterHref);
        
        // Skip processing for internal anchor links (starting with #)
        const isInternalLink = url.startsWith('#');
        
        if (isFootnoteRef || isFootnoteBack || isInternalLink) {
            return match; // Return unchanged
        }
        
        // Check if target and/or rel attributes already exist
        const hasTarget = /target\s*=/i.test(beforeHref + afterHref);
        const hasRel = /rel\s*=/i.test(beforeHref + afterHref);
        
        let attributes = beforeHref + `href="${url}"` + afterHref;
        
        // Add target="_blank" if not present
        if (!hasTarget) {
            attributes += ' target="_blank"';
        }
        
        // Add rel="noopener noreferrer" if not present
        if (!hasRel) {
            attributes += ' rel="noopener noreferrer"';
        }
        
        return `<a ${attributes.trim()}>`;
    });
}

function wrapUrlsInAnchors(text) {
    // Regular expression to match URLs (http/https with domain)
    const urlRegex = /(https?:\/\/[^\s<>'"]+\.[^\s<>'"]*[^\s<>'".,;:])/g;
    
    return text.replace(urlRegex, (url) => {
        // Check if the URL is already wrapped in an anchor tag
        const beforeUrl = text.substring(0, text.indexOf(url));
        const afterUrl = text.substring(text.indexOf(url) + url.length);
        
        // Look for existing anchor tags around this URL
        const hasAnchorBefore = /<a[^>]*href\s*=\s*["']?\s*$/.test(beforeUrl.slice(-50));
        const hasAnchorAfter = /^[^<]*<\/a>/.test(afterUrl.slice(0, 20));
        
        if (hasAnchorBefore || hasAnchorAfter) {
            return url; // Don't wrap if already in an anchor
        }
        
        return `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
    });
}

function processFootnotes(htmlContent, footnotesOnly = false) {
    // Convert footnote section from <section> to <div> and update IDs
    let processedHTML = htmlContent.replace(
        /<section id="footnotes"([^>]*?)>/i,
        '<div id="footnotes"$1>'
    ).replace(
        /<\/section>(\s*<\/body>|\s*$)/i,
        '</div>$1'
    );
    
    // Convert footnote list items to div elements with proper IDs
    processedHTML = processedHTML.replace(
        /<ol>\s*(<li id="fn\d+"[\s\S]*?)<\/ol>\s*<\/div>/i,
        (match, listContent) => {
            // Extract each list item and convert to div
            const divContent = listContent.replace(
                /<li id="fn(\d+)"([^>]*?)>([\s\S]*?)<\/li>/g,
                (liMatch, num, attrs, content) => {
                    // Process URLs in the content
                    const processedContent = wrapUrlsInAnchors(content);
                    
                    // Extract existing backlinks for reuse
                    let backlink = '';
                    const backlinkMatch = processedContent.match(/<a[^>]*class\s*=\s*["'][^"']*footnote-back[^"']*["'][^>]*>.*?<\/a>/);
                    if (backlinkMatch) {
                        backlink = backlinkMatch[0];
                    }
                    
                    // Remove backlinks from content to clean it
                    let cleanContent = processedContent.replace(
                        /<a[^>]*class\s*=\s*["'][^"']*footnote-back[^"']*["'][^>]*>.*?<\/a>/g,
                        ''
                    ).trim();
                    
                    // Remove p tag wrapper from content
                    cleanContent = cleanContent.replace(/^<p>(.*)<\/p>$/s, '$1').trim();
                    
                    // If no backlink was found, create one
                    if (!backlink) {
                        backlink = `<a href="#fnref${num}" class="footnote-back" role="doc-backlink">↩︎</a>`;
                    }
                    
                    // Create consistent structure with proper line breaks for both modes
                    const className = footnotesOnly ? ' class="footnote-item"' : '';
                    return `<div id="footnote-${num}"${className}${attrs}>
    <sup>${num}</sup>
    <span>
${cleanContent}${backlink}
    </span>
</div>`;
                }
            );
            return divContent + '</div>';
        }
    );
    
    // Update footnote reference links to match new IDs
    processedHTML = processedHTML.replace(
        /<a href="#fn(\d+)"/g,
        '<a href="#footnote-$1"'
    );
    
    // Update backlink references to match new IDs  
    processedHTML = processedHTML.replace(
        /href="#fnref(\d+)"/g,
        'href="#fnref$1"'
    );
    
    return processedHTML;
}

function extractFootnotesOnly(htmlContent) {
    // Process footnotes with the special structure for footnotes-only mode
    const processedHTML = processFootnotes(htmlContent, true);
    
    // Extract just the footnotes section
    const footnotesMatch = processedHTML.match(/<div id="footnotes"[^>]*>([\s\S]*?)<\/div>(?:\s*<\/body>|\s*$)/i);
    
    if (footnotesMatch) {
        return footnotesMatch[1]; // Return just the footnotes content without the wrapper div
    }
    
    return '';
}

function runPandoc(inputPath, footnotesOnly = false) {
    // Resolve the full path
    const fullInputPath = resolve(inputPath);
    
    // Check if file exists
    if (!existsSync(fullInputPath)) {
        console.error(`❌ Error: File not found: ${fullInputPath}`);
        process.exit(1);
    }
    
    // Check if it's a supported document format
    const supportedExtensions = ['.docx', '.doc', '.odt', '.rtf'];
    const fileExtension = extname(fullInputPath).toLowerCase();
    
    if (!supportedExtensions.includes(fileExtension)) {
        console.error(`❌ Error: Unsupported file type: ${fileExtension}`);
        console.error(`Supported formats: ${supportedExtensions.join(', ')}`);
        process.exit(1);
    }
    
    // Generate output filename
    const baseName = basename(fullInputPath, fileExtension);
    const outputPath = footnotesOnly ? resolve('footnotes.html') : resolve(`${baseName}.html`);
    const tempOutputPath = footnotesOnly ? resolve(`${baseName}_temp.html`) : outputPath;
    
    // Build pandoc command with proper quoting for paths with spaces
    const pandocCommand = `pandoc "${fullInputPath}" -t html -o "${tempOutputPath}"`;
    
    console.log(`🔄 Converting: ${basename(fullInputPath)} → ${basename(outputPath)}`);
    console.log(`📝 Running: ${pandocCommand}`);
    
    // Execute pandoc
    exec(pandocCommand, (error, stdout, stderr) => {
        if (error) {
            console.error(`❌ Error running pandoc: ${error.message}`);
            if (error.code === 127) {
                console.error(`💡 Tip: Make sure pandoc is installed. Run: brew install pandoc`);
            }
            process.exit(1);
        }
        
        if (stderr) {
            console.warn(`⚠️  Warning: ${stderr}`);
        }
        
        // Post-process the HTML
        try {
            const htmlContent = readFileSync(tempOutputPath, 'utf8');
            
            if (footnotesOnly) {
                console.log(`📝 Extracting footnotes only...`);
                const footnotesContent = extractFootnotesOnly(htmlContent);
                
                if (footnotesContent) {
                    writeFileSync(outputPath, footnotesContent, 'utf8');
                    console.log(`✅ Successfully extracted footnotes to: ${outputPath}`);
                } else {
                    console.error(`❌ No footnotes found in the document`);
                }
                
                // Clean up temporary file
                if (tempOutputPath !== outputPath && existsSync(tempOutputPath)) {
                    unlinkSync(tempOutputPath);
                }
            } else {
                console.log(`🔗 Processing links in HTML...`);
                let processedHTML = processLinksInHTML(htmlContent);
                
                console.log(`📝 Processing footnotes...`);
                processedHTML = processFootnotes(processedHTML);
                
                console.log(`🎨 Formatting HTML structure...`);
                const formattedHTML = formatHTML(processedHTML);
                
                writeFileSync(outputPath, formattedHTML, 'utf8');
                console.log(`✅ Successfully converted, processed links and footnotes, and formatted: ${outputPath}`);
            }
        } catch (processError) {
            console.error(`❌ Error processing HTML: ${processError.message}`);
            if (!footnotesOnly) {
                console.log(`✅ Basic conversion completed: ${outputPath}`);
            }
        }
        
        if (stdout) {
            console.log(stdout);
        }
    });
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length === 0) {
    console.error('❌ Error: No input file specified');
    showUsage();
    process.exit(1);
}

if (args.includes('--help') || args.includes('-h')) {
    showUsage();
    process.exit(0);
}

// Check for flags
const footnotesOnly = args.includes('-f');
const inputPath = args.find(arg => !arg.startsWith('-'));

if (!inputPath) {
    console.error('❌ Error: No input file specified');
    showUsage();
    process.exit(1);
}

runPandoc(inputPath, footnotesOnly);