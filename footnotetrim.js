#!/usr/bin/env node

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { extname, resolve } from 'path';

function showUsage() {
    console.log(`
Usage: npm run footnotetrim <shift-amount> <html-file>

Example:
  npm run footnotetrim 17 document.html
  npm run footnotetrim -5 "my document.html"
  
Shifts footnote numbers by subtracting the specified amount.
If result is negative, it becomes 0.
`);
}

function shiftFootnoteNumbers(htmlContent, shiftAmount) {
    let result = htmlContent;
    
    console.log(`🔢 Shifting all footnote numbers by ${shiftAmount}...`);
    
    // Find all footnote numbers and replace them
    // Pattern 1: id="footnote-NUMBER"
    result = result.replace(/id="footnote-(\d+)"/g, (match, num) => {
        const oldNum = parseInt(num);
        const newNum = Math.max(0, oldNum - shiftAmount);
        console.log(`📝 ${match} → id="footnote-${newNum}"`);
        return `id="footnote-${newNum}"`;
    });
    
    // Pattern 2: href="#footnote-NUMBER"
    result = result.replace(/href="#footnote-(\d+)"/g, (match, num) => {
        const oldNum = parseInt(num);
        const newNum = Math.max(0, oldNum - shiftAmount);
        console.log(`🔗 ${match} → href="#footnote-${newNum}"`);
        return `href="#footnote-${newNum}"`;
    });
    
    // Pattern 3: <sup>NUMBER</sup> (inside footnote divs)
    result = result.replace(/<sup>(\d+)<\/sup>/g, (match, num) => {
        const oldNum = parseInt(num);
        const newNum = Math.max(0, oldNum - shiftAmount);
        console.log(`⬆️  ${match} → <sup>${newNum}</sup>`);
        return `<sup>${newNum}</sup>`;
    });
    
    // Pattern 4: id="fnrefNUMBER"
    result = result.replace(/id="fnref(\d+)"/g, (match, num) => {
        const oldNum = parseInt(num);
        const newNum = Math.max(0, oldNum - shiftAmount);
        console.log(`🆔 ${match} → id="fnref${newNum}"`);
        return `id="fnref${newNum}"`;
    });
    
    // Pattern 5: href="#fnrefNUMBER"
    result = result.replace(/href="#fnref(\d+)"/g, (match, num) => {
        const oldNum = parseInt(num);
        const newNum = Math.max(0, oldNum - shiftAmount);
        console.log(`↩️  ${match} → href="#fnref${newNum}"`);
        return `href="#fnref${newNum}"`;
    });
    
    return result;
}

function shiftFootnotesInFile(shiftAmount, filePath) {
    const fullFilePath = resolve(filePath);
    
    if (!existsSync(fullFilePath)) {
        console.error(`❌ Error: File not found: ${fullFilePath}`);
        process.exit(1);
    }
    
    const fileExtension = extname(fullFilePath).toLowerCase();
    if (fileExtension !== '.html' && fileExtension !== '.htm') {
        console.error(`❌ Error: Not an HTML file: ${fileExtension}`);
        process.exit(1);
    }
    
    try {
        console.log(`📂 Reading HTML file: ${filePath}`);
        const htmlContent = readFileSync(fullFilePath, 'utf8');
        
        const shiftedHTML = shiftFootnoteNumbers(htmlContent, shiftAmount);
        
        console.log(`💾 Writing updated HTML...`);
        writeFileSync(fullFilePath, shiftedHTML, 'utf8');
        
        console.log(`✅ Successfully shifted footnotes in: ${fullFilePath}`);
        
    } catch (error) {
        console.error(`❌ Error processing file: ${error.message}`);
        process.exit(1);
    }
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    showUsage();
    process.exit(args.length === 0 ? 1 : 0);
}

if (args.length !== 2) {
    console.error('❌ Error: Expected exactly 2 arguments (shift amount and file path)');
    showUsage();
    process.exit(1);
}

const shiftAmount = parseInt(args[0]);
const filePath = args[1];

if (isNaN(shiftAmount)) {
    console.error(`❌ Error: Invalid shift amount: ${args[0]}`);
    process.exit(1);
}

shiftFootnotesInFile(shiftAmount, filePath);