# Document Parser

A collection of Node.js scripts that convert Word documents to HTML using pandoc and format the output for better readability. These tools provide a simple command-line interface for document conversion with proper error handling and support for files with spaces in their names.

## Description

This toolkit includes two scripts:

### `parsedoc` - Document Conversion
The `parsedoc` script is a wrapper around pandoc that simplifies the process of converting Word documents to HTML format. It automatically handles:

- File path resolution and validation
- Support for multiple document formats
- Proper quoting of file paths with spaces
- Error handling for missing files and unsupported formats
- Automatic output file naming
- **Link processing**: Automatically adds `target="_blank"` and `rel="noopener noreferrer"` to all links
- **HTML formatting**: Automatically formats the output HTML with proper indentation and structure
- **Tag optimization**: Converts `<em>` tags to `<i>` and `<strong>` tags to `<b>` for cleaner markup

### `parsedocformat` - HTML Formatting
The `parsedocformat` script takes existing HTML files and formats them for better readability by:

- Placing opening tags on their own lines
- Putting text content on separate lines
- Placing closing tags on their own lines
- Adding proper indentation (4 spaces per level)
- Smart handling of inline tags, single-line tags, and block elements
- **Proper inline formatting**: Keeps inline elements like `<a>` tags inline with surrounding text
- **Tag optimization**: Converts `<em>` tags to `<i>` and `<strong>` tags to `<b>` for cleaner markup

## Prerequisites

- Node.js installed on your system
- Pandoc installed (the script will provide installation hints if missing)

### Installing Pandoc

If you don't have pandoc installed, you can install it using:

```bash
# macOS (using Homebrew)
brew install pandoc

# Linux (Ubuntu/Debian)
sudo apt-get install pandoc

# Windows (using Chocolatey)
choco install pandoc
```

## Supported File Formats

- `.docx` - Microsoft Word documents
- `.doc` - Legacy Microsoft Word documents
- `.odt` - OpenDocument Text documents
- `.rtf` - Rich Text Format documents

## Usage

### Document Conversion

#### Basic Command Structure

```bash
npm run parsedoc <path-to-document>
```

#### Usage Examples

##### Convert a document in the current directory
```bash
npm run parsedoc document.docx
```

##### Convert a document with spaces in the filename
```bash
npm run parsedoc "Rice TE July 8_clean_to submit-article-only.docx"
```

##### Convert a document with full path
```bash
npm run parsedoc "/Users/username/Documents/my document.docx"
```

##### Convert a document in a subdirectory
```bash
npm run parsedoc ./docs/report.docx
```

#### Help Command

To see usage information and examples:

```bash
npm run parsedoc -- --help
```

### HTML Formatting

After converting a document, you can format the HTML for better readability:

#### Basic Command Structure

```bash
npm run parsedocformat <path-to-html-file>
```

#### Usage Examples

##### Format an HTML file in the current directory
```bash
npm run parsedocformat document.html
```

##### Format an HTML file with spaces in the filename
```bash
npm run parsedocformat "Rice TE July 8_clean_to submit-article-only.html"
```

##### Format an HTML file with full path
```bash
npm run parsedocformat "/Users/username/Documents/document.html"
```

#### Help Command for Formatting

```bash
npm run parsedocformat -- --help
```

### Complete Workflow

The `parsedoc` script now automatically handles the complete workflow:

```bash
# Single command converts, processes links, and formats HTML
npm run parsedoc "document.docx"
```

If you need to reformat an existing HTML file, you can use:

```bash
# Format an existing HTML file
npm run parsedocformat "document.html"
```

## Output

### Document Conversion Output

The `parsedoc` script automatically generates an HTML file with the same base name as the input document. For example:

- Input: `document.docx` → Output: `document.html`
- Input: `report.doc` → Output: `report.html`

The output file is created in the current working directory and includes:
- All links with `target="_blank"` and `rel="noopener noreferrer"` attributes
- Proper HTML structure from pandoc conversion
- Clean formatting with proper indentation and inline element handling
- Optimized tags (`<i>` instead of `<em>`, `<b>` instead of `<strong>`)

### HTML Formatting Output

The `parsedocformat` script modifies the existing HTML file in-place, transforming:

**Before formatting:**
```html
<p>Rice is both a vital food crop <strong><a href="https://example.com" target="_blank" rel="noopener noreferrer">and a significant methane emitter</a></strong>, responsible for around <em>10%</em> of global methane emissions.</p>
```

**After formatting:**
```html
<p>
    Rice is both a vital food crop <b><a href="https://example.com" target="_blank" rel="noopener noreferrer">and a significant methane emitter</a></b>, responsible for around <i>10%</i> of global methane emissions.
</p>
```

## Error Handling

Both scripts provide helpful error messages for common issues:

### Document Conversion Errors
- **File not found**: Displays the full path that was searched
- **Unsupported format**: Lists all supported file extensions
- **Pandoc not installed**: Provides installation instructions
- **General pandoc errors**: Shows the underlying pandoc error message
- **Link processing errors**: Falls back to basic conversion if link processing fails

### HTML Formatting Errors
- **File not found**: Displays the full path that was searched
- **Non-HTML file**: Only accepts .html and .htm files
- **File processing errors**: Shows detailed error messages for formatting issues

## Example Output

### Document Conversion Example

```bash
$ npm run parsedoc "Rice TE July 8_clean_to submit-article-only.docx"

> vanilla-js@0.0.0 parsedoc
> node parsedoc.js Rice TE July 8_clean_to submit-article-only.docx

🔄 Converting: Rice TE July 8_clean_to submit-article-only.docx → Rice TE July 8_clean_to submit-article-only.html
📝 Running: pandoc "Rice TE July 8_clean_to submit-article-only.docx" -t html -o "Rice TE July 8_clean_to submit-article-only.html"
🔗 Processing links in HTML...
🎨 Formatting HTML structure...
✅ Successfully converted, processed links, and formatted: /current/directory/Rice TE July 8_clean_to submit-article-only.html
```

### HTML Formatting Example

```bash
$ npm run parsedocformat "Rice TE July 8_clean_to submit-article-only.html"

> vanilla-js@0.0.0 parsedocformat
> node parsedocformat.js Rice TE July 8_clean_to submit-article-only.html

📝 Reading HTML file: Rice TE July 8_clean_to submit-article-only.html
🎨 Formatting HTML structure...
💾 Writing formatted HTML...
✅ Successfully formatted: /current/directory/Rice TE July 8_clean_to submit-article-only.html
```

## Technical Details

### Document Conversion (`parsedoc`)
- **Language**: Node.js (ES modules)
- **Dependencies**: Uses Node.js built-in modules (`child_process`, `fs`, `path`) and imports formatting logic from `parsedocformat.js`
- **Pandoc command**: `pandoc <input> -t html -o <output>`
- **File validation**: Checks file existence and extension before processing
- **Path handling**: Properly quotes paths to handle spaces and special characters
- **Link processing**: Uses regex to find and modify anchor tags after conversion
- **HTML formatting**: Imports and uses the same formatting logic as `parsedocformat` for consistent output
- **Tag optimization**: Converts `<em>` to `<i>` and `<strong>` to `<b>` tags during formatting

### HTML Formatting (`parsedocformat`)
- **Language**: Node.js (ES modules)
- **Dependencies**: Uses Node.js built-in modules (`fs`, `path`)
- **Processing**: Tokenizes HTML into tags and text, then reformats with proper indentation
- **Smart formatting**: Differentiates between inline, single-line, and block elements
- **Inline element handling**: Properly preserves inline flow for elements like `<a>`, `<i>`, `<b>`, etc.
- **Tag optimization**: Converts `<em>` to `<i>` and `<strong>` to `<b>` tags for cleaner markup
- **Modular design**: Exports `formatHTML` function for reuse in other scripts
- **In-place modification**: Overwrites the original HTML file with formatted version

## Troubleshooting

### Document Conversion Issues

#### Pandoc not found
If you get a "pandoc not found" error, install pandoc using the instructions above.

#### Permission denied
Make sure you have read permissions for the input file and write permissions for the output directory.

#### Unsupported file format
The `parsedoc` script only supports document formats that pandoc can read. Check the supported formats list above.

#### File not found
Double-check the file path and ensure the file exists. Use quotes around paths with spaces.

### HTML Formatting Issues

#### Not an HTML file
The `parsedocformat` script only works with .html and .htm files. Make sure you're formatting the correct file type.

#### Formatting looks wrong
The formatter is designed to work with standard HTML. If you have complex or non-standard HTML structures, some manual adjustment might be needed.

#### File backup
The formatter modifies files in-place. Consider making a backup of important HTML files before formatting.

### General Tips

- Always use quotes around file paths that contain spaces
- Run the help commands (`-- --help`) to see usage examples
- Check file permissions if you encounter access errors
- For the complete workflow, run `parsedoc` first, then `parsedocformat`