#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, extname } from 'path';

function showUsage() {
    console.log(`
Usage: npm run parsedocformat <path-to-html-file>

Example:
  npm run parsedocformat document.html
  npm run parsedocformat "./Rice TE July 8_clean_to submit-article-only.html"
  
Formats HTML files by placing:
- Opening tags on their own lines
- Text content on separate lines
- Closing tags on their own lines

This creates a more readable HTML structure.
`);
}

function formatHTML(htmlContent) {
    // Self-closing tags that don't need formatting
    const selfClosingTags = ['img', 'br', 'hr', 'input', 'meta', 'link', 'col'];
    
    // Inline tags that should stay on the same line with their content
    const inlineTags = ['a', 'strong', 'b', 'em', 'i', 'span', 'code', 'sub', 'sup', 'mark'];
    
    // Tags that should have their content on the same line (for single-line content)
    const singleLineTags = ['title', 'th', 'td'];
    
    // Tags whose text content should be kept as continuous text (not split by newlines)
    const continuousTextTags = ['p', 'li', 'blockquote', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
    
    // Replace <em> with <i> and <strong> with <b>
    htmlContent = htmlContent
        .replace(/<em(\s[^>]*)?>/g, '<i$1>')
        .replace(/<\/em>/g, '</i>')
        .replace(/<strong(\s[^>]*)?>/g, '<b$1>')
        .replace(/<\/strong>/g, '</b>');
    
    // Normalize whitespace
    let formatted = htmlContent
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n');
    
    // Split content into tokens (tags and text)
    const tokens = [];
    const tagRegex = /<(\/?)([\w-]+)([^>]*)>/g;
    let lastIndex = 0;
    let match;
    
    while ((match = tagRegex.exec(htmlContent)) !== null) {
        // Add text before the tag
        if (match.index > lastIndex) {
            const textContent = htmlContent.slice(lastIndex, match.index);
            if (textContent) {
                tokens.push({ type: 'text', content: textContent });
            }
        }
        
        const isClosing = match[1] === '/';
        const tagName = match[2].toLowerCase();
        const fullTag = match[0];
        
        tokens.push({
            type: 'tag',
            content: fullTag,
            tagName: tagName,
            isClosing: isClosing,
            isSelfClosing: selfClosingTags.includes(tagName),
            isInline: inlineTags.includes(tagName),
            isSingleLine: singleLineTags.includes(tagName),
            isContinuousText: continuousTextTags.includes(tagName)
        });
        
        lastIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    if (lastIndex < htmlContent.length) {
        const textContent = htmlContent.slice(lastIndex);
        if (textContent) {
            tokens.push({ type: 'text', content: textContent });
        }
    }
    
    // Format tokens with proper indentation
    let result = '';
    let indentLevel = 0;
    const indentSize = 4;
    let inlineDepth = 0; // Track how deep we are in nested inline tags
    let continuousTextDepth = 0; // Track if we're inside tags that should have continuous text
    
    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        const nextToken = tokens[i + 1];
        const prevToken = tokens[i - 1];
        
        if (token.type === 'tag') {
            if (token.isClosing) {
                // Track inline depth
                if (token.isInline) {
                    inlineDepth--;
                }
                
                // Track continuous text depth
                if (token.isContinuousText) {
                    continuousTextDepth--;
                }
                
                // Decrease indent before closing tags (except inline)
                if (!token.isInline && !token.isSingleLine) {
                    indentLevel--;
                }
                
                // Handle closing tags
                if (token.isInline) {
                    // Inline closing tags stay on same line
                    result += token.content;
                } else if (token.isSingleLine) {
                    // Single-line closing tags (like </title>) stay on same line
                    result += token.content;
                } else {
                    // Block closing tags get their own line with proper indent
                    result += '\n' + ' '.repeat(indentLevel * indentSize) + token.content;
                }
                
                // Add newline after closing tags (except inline ones in text)
                if (!token.isInline && nextToken) {
                    result += '\n';
                }
                
            } else {
                // Handle opening tags
                if (token.isSelfClosing) {
                    // Self-closing tags
                    result += '\n' + ' '.repeat(indentLevel * indentSize) + token.content;
                    if (nextToken) {
                        result += '\n';
                    }
                } else if (token.isInline) {
                    // Track inline depth
                    inlineDepth++;
                    
                    // Inline opening tags should not get newlines unless at document start
                    if (!prevToken && result === '') {
                        // Very start of document
                        result += ' '.repeat(indentLevel * indentSize) + token.content;
                    } else {
                        // Always stay inline - no newlines before inline tags
                        result += token.content;
                    }
                } else if (token.isContinuousText) {
                    // Track continuous text depth
                    continuousTextDepth++;
                    
                    // Continuous text tags (like <p>) get their own line
                    result += '\n' + ' '.repeat(indentLevel * indentSize) + token.content;
                    indentLevel++;
                } else if (token.isSingleLine) {
                    // Single-line opening tags
                    result += '\n' + ' '.repeat(indentLevel * indentSize) + token.content;
                } else {
                    // Block opening tags
                    result += '\n' + ' '.repeat(indentLevel * indentSize) + token.content;
                    indentLevel++;
                }
            }
        } else if (token.type === 'text') {
            // Handle text content
            // Check if we're inside inline tags by looking at context
            const isInInlineContext = prevToken && prevToken.type === 'tag' && 
                                    prevToken.isInline && !prevToken.isClosing;
            
            // Check if previous token was an inline closing tag (text after </a>, </i>, etc.)
            const isAfterInlineClosing = prevToken && prevToken.type === 'tag' && 
                                       prevToken.isInline && prevToken.isClosing;
            
            // Check if next token is an inline tag (text before inline tags)
            const isBeforeInlineOpening = nextToken && nextToken.type === 'tag' && 
                                        nextToken.isInline && !nextToken.isClosing;
            
            // Check if we're currently inside any inline tags
            const isInsideInlineTags = inlineDepth > 0;
            
            // Check if we're inside continuous text tags
            const isInsideContinuousText = continuousTextDepth > 0;
            
            if (isInInlineContext || isAfterInlineClosing || isBeforeInlineOpening || isInsideInlineTags || (prevToken && prevToken.type === 'tag' && prevToken.isSingleLine && !prevToken.isClosing)) {
                // Text that should stay inline - preserve original spacing but normalize newlines to spaces
                result += token.content.replace(/\s+/g, ' ');
            } else if (isInsideContinuousText) {
                // Text inside continuous text tags (like <p>) - keep as single line but normalize whitespace
                const normalizedText = token.content.replace(/\s+/g, ' ').trim();
                if (normalizedText) {
                    result += '\n' + ' '.repeat(indentLevel * indentSize) + normalizedText;
                }
            } else {
                // Block text content - normalize whitespace but preserve structure
                const lines = token.content.split('\n').map(line => line.trim()).filter(line => line);
                for (const line of lines) {
                    if (line) {
                        result += '\n' + ' '.repeat(indentLevel * indentSize) + line;
                    }
                }
            }
        }
    }
    
    // Clean up the result
    result = result
        .replace(/^\n+/, '')  // Remove leading newlines
        .replace(/\n\s*\n\s*\n+/g, '\n\n')  // Remove excessive newlines
        .replace(/\n+$/, '\n');  // Ensure single trailing newline
    
    return result;
}

function formatHTMLFile(inputPath) {
    // Resolve the full path
    const fullInputPath = resolve(inputPath);
    
    // Check if file exists
    if (!existsSync(fullInputPath)) {
        console.error(`❌ Error: File not found: ${fullInputPath}`);
        process.exit(1);
    }
    
    // Check if it's an HTML file
    const fileExtension = extname(fullInputPath).toLowerCase();
    if (fileExtension !== '.html' && fileExtension !== '.htm') {
        console.error(`❌ Error: Not an HTML file: ${fileExtension}`);
        console.error('This script only works with .html or .htm files');
        process.exit(1);
    }
    
    try {
        console.log(`📝 Reading HTML file: ${inputPath}`);
        const htmlContent = readFileSync(fullInputPath, 'utf8');
        
        console.log(`🎨 Formatting HTML structure...`);
        const formattedHTML = formatHTML(htmlContent);
        
        console.log(`💾 Writing formatted HTML...`);
        writeFileSync(fullInputPath, formattedHTML, 'utf8');
        
        console.log(`✅ Successfully formatted: ${fullInputPath}`);
        
    } catch (error) {
        console.error(`❌ Error processing file: ${error.message}`);
        process.exit(1);
    }
}

// Export formatHTML function for use in other modules
export { formatHTML };

// Only run CLI logic if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    // Parse command line arguments
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.error('❌ Error: No HTML file specified');
        showUsage();
        process.exit(1);
    }

    if (args[0] === '--help' || args[0] === '-h') {
        showUsage();
        process.exit(0);
    }

    const inputPath = args[0];
    formatHTMLFile(inputPath);
}