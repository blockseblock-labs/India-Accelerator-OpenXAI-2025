# Sample PDF for Testing

This directory is for storing sample PDF files for testing the Study Notes Generator application.

## Getting a Sample PDF

You can download a sample PDF from one of these sources:

### Option 1: Download from Internet Archive
```bash
# Download a sample academic paper
curl -o sample.pdf "https://ia800504.us.archive.org/15/items/arxiv-0704.0001/0704.0001.pdf"
```

### Option 2: Create a Simple PDF
You can create a simple PDF using any of these methods:

1. **Using LibreOffice Writer:**
   - Open LibreOffice Writer
   - Type some sample content
   - Save as PDF

2. **Using Google Docs:**
   - Create a new document
   - Add some content
   - File > Download > PDF Document

3. **Using Online PDF Generators:**
   - Visit https://www.ilovepdf.com/text_to_pdf
   - Convert text to PDF

### Option 3: Use a Sample Academic Paper
Download a sample academic paper from arXiv:
```bash
curl -o sample.pdf "https://arxiv.org/pdf/1706.03762.pdf"
```

## File Structure
```
example/
├── README.md          # This file
└── sample.pdf         # Your sample PDF file (not included in repo)
```

## Testing with the Sample PDF

1. Place your sample PDF in this directory
2. Start the application using the development script
3. Navigate to the upload page
4. Upload the sample.pdf file
5. Wait for processing to complete
6. View the generated notes

## Note
The sample.pdf file is not included in the repository to avoid copyright issues. Please download or create your own sample PDF for testing purposes.
